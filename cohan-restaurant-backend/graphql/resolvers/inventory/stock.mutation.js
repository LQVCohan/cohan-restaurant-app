// src/graphql/resolvers/inventory/stockItem.mutation.js
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { GraphQLError } from "graphql";
import {
  StockItem,
  StockMovement,
  Ingredient,
  Warehouse,
} from "../../../models/index.js";
import { PERMISSIONS } from "../../../src/constants/permissions.js";
import { requireRestaurantPermission } from "../../../src/services/auth/authorization.service.js";

const hashReceipt = (values) =>
  createHash("sha256").update(JSON.stringify(values)).digest("hex");

const receiptConflict = () =>
  new GraphQLError("Dòng nhập này đã được ghi với thông tin khác. Kiểm tra lịch sử nhập kho.", {
    extensions: { code: "STOCK_RECEIPT_KEY_REUSED" },
  });

export default {
  receiveStock: async (
    _p,
    {
      restaurantId,
      warehouseId,
      ingredientId,
      qty,
      costPerBaseUnit,
      reason,
      lot,
      expiry,
      supplierNote,
      receiptKey,
    },
    ctx,
  ) => {
    if (
      ![restaurantId, warehouseId, ingredientId].every(mongoose.isValidObjectId)
    ) {
      throw new GraphQLError("Invalid ids");
    }

    const nQty = Number(qty);
    const nCost = Number(costPerBaseUnit);
    if (!Number.isFinite(nQty) || nQty <= 0) {
      throw new GraphQLError("qty must be > 0");
    }
    if (!Number.isFinite(nCost) || nCost <= 0) {
      throw new GraphQLError("costPerBaseUnit is required and must be > 0");
    }

    await requireRestaurantPermission(ctx, restaurantId, PERMISSIONS.STOCK_WRITE);

    if (receiptKey != null && !/^[a-f0-9]{32}$/.test(receiptKey)) {
      throw new GraphQLError("Invalid stock receipt key");
    }
    const scope = { restaurantId, warehouseId, ingredientId };
    const movement = {
      ...scope,
      type: "inbound",
      qty: nQty,
      reason: reason || "Nhập kho",
      meta: {
        lot: lot?.trim() || null,
        expiry: expiry || null,
        supplierNote: supplierNote?.trim() || null,
        costPerBaseUnit: nCost,
        totalValue: nQty * nCost,
      },
    };

    // The movement's built-in unique ID also serializes concurrent keyed receipts.
    const movementId = receiptKey == null
      ? null
      : hashReceipt(["receiveStock", restaurantId.toLowerCase(), receiptKey]).slice(0, 24);
    const fingerprint = movementId ? hashReceipt(movement) : null;
    if (movementId) {
      movement._id = movementId;
      movement.meta.receiptFingerprint = fingerprint;
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        if (movementId) {
          const saved = await StockMovement.findById(movementId).session(session).lean();
          if (saved) {
            if (saved.meta?.receiptFingerprint !== fingerprint) throw receiptConflict();
            return;
          }
        }

        await StockMovement.create([movement], { session });
        await StockItem.findOneAndUpdate(
          scope,
          {
            $inc: { onHand: nQty },
            $push: {
              batches: {
                lot: movement.meta.lot || undefined,
                qty: nQty,
                expiry: expiry || undefined,
                costPerBaseUnit: nCost,
              },
            },
            $setOnInsert: { reserved: 0 },
          },
          { new: true, upsert: true, runValidators: true, session },
        );

        await Ingredient.updateOne(
          { _id: ingredientId, restaurantId },
          { $set: { costPerBaseUnit: nCost } },
          { session },
        );
      });
    } catch (error) {
      if (error instanceof GraphQLError) throw error;
      if (!movementId || error?.code !== 11000 || error.keyPattern?._id !== 1) {
        throw new GraphQLError(error?.message || "receiveStock failed");
      }
      const saved = await StockMovement.findById(movementId).lean();
      if (saved?.meta?.receiptFingerprint !== fingerprint) throw receiptConflict();
    } finally {
      await session.endSession();
    }
    return StockItem.findOne(scope).lean({ virtuals: true });
  },

  upsertStockItem: async (
    _p,
    { restaurantId, warehouseId, ingredientId, onHand, reserved, batches },
    ctx,
  ) => {
    if (
      ![restaurantId, warehouseId, ingredientId].every(mongoose.isValidObjectId)
    ) {
      throw new GraphQLError("Invalid ids");
    }

    await requireRestaurantPermission(ctx, restaurantId, PERMISSIONS.STOCK_WRITE);

    const update = { $set: { restaurantId, warehouseId, ingredientId } };
    if (typeof onHand === "number" && Number.isFinite(onHand))
      update.$set.onHand = onHand;
    if (typeof reserved === "number" && Number.isFinite(reserved))
      update.$set.reserved = reserved;
    if (Array.isArray(batches)) update.$set.batches = batches;

    const doc = await StockItem.findOneAndUpdate(
      { restaurantId, warehouseId, ingredientId },
      update,
      { new: true, upsert: true, runValidators: true },
    ).lean({ virtuals: true });

    return doc;
  },

  // kiểm kê/điều chỉnh: onHand += qty, log movement adjustment (qty signed)
  adjustStock: async (
    _p,
    { restaurantId, warehouseId, ingredientId, qty, reason },
    ctx,
  ) => {
    if (
      ![restaurantId, warehouseId, ingredientId].every(mongoose.isValidObjectId)
    ) {
      throw new GraphQLError("Invalid ids");
    }

    const nQty = Number(qty);
    if (!Number.isFinite(nQty) || nQty === 0) {
      throw new GraphQLError("qty must be a non-zero number");
    }

    await requireRestaurantPermission(ctx, restaurantId, PERMISSIONS.STOCK_WRITE);

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await StockItem.findOneAndUpdate(
          { restaurantId, warehouseId, ingredientId },
          { $inc: { onHand: nQty } },
          { new: true, upsert: true, runValidators: true, session },
        );

        await StockMovement.create(
          [
            {
              restaurantId,
              warehouseId,
              ingredientId,
              type: "adjustment",
              qty: nQty,
              reason,
              meta: {},
            },
          ],
          { session },
        );
      });

      return StockItem.findOne({
        restaurantId,
        warehouseId,
        ingredientId,
      }).lean({
        virtuals: true,
      });
    } catch (e) {
      throw new GraphQLError(e?.message || "adjustStock failed");
    } finally {
      session.endSession();
    }
  },

  // transfer: trừ kho nguồn, cộng kho đích, log movement 2 dòng
  transferStock: async (
    _p,
    { restaurantId, fromWarehouseId, toWarehouseId, ingredientId, qty, reason },
    ctx,
  ) => {
    if (
      ![restaurantId, fromWarehouseId, toWarehouseId, ingredientId].every(
        mongoose.isValidObjectId,
      )
    ) {
      throw new GraphQLError("Invalid ids");
    }
    if (String(fromWarehouseId) === String(toWarehouseId)) {
      throw new GraphQLError("Kho nguồn và kho đích phải khác nhau.");
    }

    const nQty = Number(qty);
    if (!Number.isFinite(nQty) || nQty <= 0) {
      throw new GraphQLError("qty must be > 0");
    }

    await requireRestaurantPermission(ctx, restaurantId, PERMISSIONS.STOCK_WRITE);

    const warehouseCount = await Warehouse.countDocuments({
      _id: { $in: [fromWarehouseId, toWarehouseId] },
      restaurantId,
      isActive: true,
    });
    if (warehouseCount !== 2) {
      throw new GraphQLError(
        "Kho nguồn và kho đích phải đang hoạt động trong cùng nhà hàng.",
      );
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const src = await StockItem.findOne({
          restaurantId,
          warehouseId: fromWarehouseId,
          ingredientId,
        }).session(session);

        if (!src) {
          throw new GraphQLError("Kho nguồn chưa có nguyên liệu này.");
        }

        const available = Number(src.onHand || 0) - Number(src.reserved || 0);
        if (available < nQty) {
          throw new GraphQLError(
            "Số lượng chuyển vượt quá tồn khả dụng của kho nguồn.",
          );
        }

        src.onHand -= nQty;
        await src.save({ session });

        await StockItem.findOneAndUpdate(
          { restaurantId, warehouseId: toWarehouseId, ingredientId },
          {
            $inc: { onHand: nQty },
            $setOnInsert: { reserved: 0 },
          },
          { new: true, upsert: true, runValidators: true, session },
        );

        await StockMovement.create(
          [
            {
              restaurantId,
              warehouseId: fromWarehouseId,
              ingredientId,
              type: "transfer",
              qty: -nQty,
              reason,
              meta: { toWarehouseId },
            },
            {
              restaurantId,
              warehouseId: toWarehouseId,
              ingredientId,
              type: "transfer",
              qty: nQty,
              reason,
              meta: { fromWarehouseId },
            },
          ],
          { session },
        );
      });

      return true;
    } catch (e) {
      throw new GraphQLError(e?.message || "transferStock failed");
    } finally {
      session.endSession();
    }
  },
};
