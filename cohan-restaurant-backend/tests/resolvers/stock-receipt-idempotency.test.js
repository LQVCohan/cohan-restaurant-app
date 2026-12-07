import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StockItem, StockMovement, Ingredient } from "../../models/index.js";
import { requireRestaurantPermission } from "../../src/services/auth/authorization.service.js";
import stockMutations from "../../graphql/resolvers/inventory/stock.mutation.js";

vi.mock("../../models/index.js", () => ({
  StockItem: { findOne: vi.fn(), findOneAndUpdate: vi.fn() },
  StockMovement: { findById: vi.fn(), create: vi.fn() },
  Ingredient: { updateOne: vi.fn() },
  Warehouse: {},
}));
vi.mock("../../src/services/auth/authorization.service.js", () => ({
  requireRestaurantPermission: vi.fn(),
}));

const receipt = {
  restaurantId: "66a000000000000000000001",
  warehouseId: "66a000000000000000000002",
  ingredientId: "66a000000000000000000003",
  qty: 5,
  costPerBaseUnit: 12000,
  receiptKey: "0123456789abcdef0123456789abcdef",
};

const session = {
  withTransaction: vi.fn(async (operation) => operation()),
  endSession: vi.fn(),
};
const movements = new Map();
const receive = (args = receipt) => stockMutations.receiveStock(null, args, {});

beforeEach(() => {
  vi.resetAllMocks();
  movements.clear();
  vi.spyOn(mongoose, "startSession").mockResolvedValue(session);
  StockMovement.findById.mockImplementation((id) => {
    const query = { lean: async () => movements.get(id) };
    return { ...query, session: () => query };
  });
  StockMovement.create.mockImplementation(async ([movement]) => {
    if (movement._id) movements.set(movement._id, movement);
  });
  StockItem.findOne.mockReturnValue({ lean: async () => ({ onHand: 5 }) });
});

describe("keyed warehouse receipt", () => {
  it("replays the same receipt without applying another stock movement", async () => {
    await receive();
    await expect(receive()).resolves.toEqual({ onHand: 5 });
    expect(StockMovement.create).toHaveBeenCalledTimes(1);
    expect(StockItem.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(StockItem.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ warehouseId: receipt.warehouseId }),
      expect.objectContaining({ $inc: { onHand: 5 } }),
      expect.objectContaining({ session }),
    );
    expect(Ingredient.updateOne).toHaveBeenCalledTimes(1);
    expect(requireRestaurantPermission).toHaveBeenCalledTimes(2);
  });

  it("rejects changed details without adding more stock", async () => {
    await receive();
    await expect(receive({ ...receipt, qty: 8 })).rejects.toMatchObject({
      extensions: { code: "STOCK_RECEIPT_KEY_REUSED" },
    });
    expect(StockItem.findOneAndUpdate).toHaveBeenCalledTimes(1);
  });

  it("reads the winner of a concurrent movement insertion", async () => {
    StockMovement.create.mockImplementationOnce(async ([movement]) => {
      movements.set(movement._id, movement);
      throw Object.assign(new Error("duplicate movement"), { code: 11000, keyPattern: { _id: 1 } });
    });
    await expect(receive()).resolves.toEqual({ onHand: 5 });
    expect(StockMovement.findById).toHaveBeenCalledTimes(2);
    expect(StockItem.findOneAndUpdate).not.toHaveBeenCalled();
    expect(Ingredient.updateOne).not.toHaveBeenCalled();
  });

  it("accepts a receipt without a key from an existing caller", async () => {
    await receive({ ...receipt, receiptKey: undefined });
    const [[movement]] = StockMovement.create.mock.calls[0];
    expect(movement).not.toHaveProperty("_id");
    expect(movement.meta).not.toHaveProperty("receiptFingerprint");
    expect(StockMovement.findById).not.toHaveBeenCalled();
    expect(StockItem.findOneAndUpdate).toHaveBeenCalledTimes(1);
  });
});
