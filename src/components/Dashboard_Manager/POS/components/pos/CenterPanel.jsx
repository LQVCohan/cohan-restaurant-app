// src/components/Dashboard_Manager/POS/components/panels/CenterPanel.jsx
import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { gql, useLazyQuery, useQuery } from "@apollo/client";
import cls from "./CenterPanel.module.scss";
import { usePos } from "../../../../../context/PosContext";
import { formatPrice } from "../../utils/format";
import MenuItemModal from "../modals/MenuItemModal";
import { useActiveMenuPromotions } from "@/hooks/useActiveMenuPromotions";
import { useNotification } from "@/hooks/useNotification";
import { MENU_ITEM_INVENTORY_STATUS } from "@/utils/menuItemAvailability";
import { MENU_AVAILABILITY_SOCKET_EVENT } from "@/hooks/useSocketOrder";
import {
  buildPosCategoryTabs,
  filterPosMenuByCategory,
  hasPosCategory,
  POS_ALL_CATEGORY_KEY,
} from "./posMenuCategoryUtils";

const SEARCH_SUGGESTIONS = gql`
  query PosSearchSuggestions($query: String!, $timeSlot: TimeSlot) {
    searchSuggestions(query: $query, timeSlot: $timeSlot, limitPerType: 6) {
      menuItems {
        id
        name
        timeSlot
        thumbImage
        basePrice
      }
    }
  }
`;

const POS_MENU_CATEGORIES = gql`
  query PosMenuCategories($restaurantId: ID!, $timeSlot: TimeSlot!) {
    categories(restaurantId: $restaurantId, timeSlot: $timeSlot) {
      id
      name
      order
      isActive
      menuItemCount
    }
  }
`;

// Icon Search SVG
const SearchIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity: 0.5 }}
  >
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

function getMenuItemIdFromAvailabilityEvent(evt) {
  return evt?.menuItemId || evt?.menuId || evt?.dishId || null;
}

function parseMenuPrice(value) {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

export default function CenterPanel() {
  const {
    restaurantId,
    filteredMenu,
    setSearchTerm,
    addToOrder,
    timeSlotOptions,
    selectedTimeSlot,
    setSelectedTimeSlot,
  } = usePos();

  const { showNotification } = useNotification();
  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [availabilityOverrides, setAvailabilityOverrides] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(
    POS_ALL_CATEGORY_KEY,
  );
  const hideTimerRef = useRef(null);
  const suggestionRequestRef = useRef(0);

  useEffect(() => {
    const handleAvailabilityEvent = (event) => {
      const evt = event?.detail?.event;
      if (!evt?.type) return;
      if (
        evt.restaurantId &&
        restaurantId &&
        String(evt.restaurantId) !== String(restaurantId)
      ) {
        return;
      }
      const menuItemId = getMenuItemIdFromAvailabilityEvent(evt);
      if (!menuItemId) return;

      if (evt.type === "MENU_ITEM_OUT_OF_STOCK") {
        setAvailabilityOverrides((prev) => ({
          ...prev,
          [String(menuItemId)]: {
            status: "out_of_stock",
            reason: evt.reason || "reserve_failed",
            updatedAt: Date.now(),
          },
        }));
      }

      if (evt.type === "MENU_ITEM_AVAILABLE_AGAIN") {
        setAvailabilityOverrides((prev) => ({
          ...prev,
          [String(menuItemId)]: {
            status: "available",
            reason: evt.source || "available_again",
            updatedAt: Date.now(),
          },
        }));
      }
    };

    window.addEventListener(
      MENU_AVAILABILITY_SOCKET_EVENT,
      handleAvailabilityEvent,
    );
    return () =>
      window.removeEventListener(
        MENU_AVAILABILITY_SOCKET_EVENT,
        handleAvailabilityEvent,
      );
  }, [restaurantId]);

  const recentKey = useMemo(
    () => `pos_recent_searches_${restaurantId || "na"}`,
    [restaurantId],
  );

  const [loadSuggestions, { error: suggestionsError }] = useLazyQuery(
    SEARCH_SUGGESTIONS,
    { fetchPolicy: "network-only" },
  );

  const {
    data: menuCategoriesData,
    error: menuCategoriesError,
  } = useQuery(POS_MENU_CATEGORIES, {
    variables: {
      restaurantId,
      timeSlot: selectedTimeSlot,
    },
    skip: !restaurantId || !selectedTimeSlot,
    fetchPolicy: "cache-and-network",
    errorPolicy: "all",
  });

  useEffect(() => {
    if (!recentKey) return;
    try {
      const raw = localStorage.getItem(recentKey);
      const parsed = JSON.parse(raw || "[]");
      if (Array.isArray(parsed)) setRecentSearches(parsed);
    } catch {
      setRecentSearches([]);
    }
  }, [recentKey]);

  useEffect(() => {
    if (suggestionsError) {
      console.error("POS searchSuggestions error:", suggestionsError);
    }
  }, [suggestionsError]);

  useEffect(() => {
    if (menuCategoriesError) {
      console.error("POS menu categories error:", menuCategoriesError);
    }
  }, [menuCategoriesError]);

  useEffect(() => {
    const query = searchValue.trim();
    if (!query) {
      suggestionRequestRef.current += 1;
      setSuggestions([]);
      return;
    }
    const requestId = suggestionRequestRef.current + 1;
    suggestionRequestRef.current = requestId;
    const timer = setTimeout(async () => {
      try {
        const { data } = await loadSuggestions({
          variables: {
            query,
            timeSlot: selectedTimeSlot || null,
          },
        });
        if (requestId !== suggestionRequestRef.current) return;
        const items = data?.searchSuggestions?.menuItems || [];
        setSuggestions(items);
      } catch (error) {
        if (requestId !== suggestionRequestRef.current) return;
        console.error("POS searchSuggestions error:", error);
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchValue, selectedTimeSlot, loadSuggestions]);

  const categoryTabs = useMemo(
    () => buildPosCategoryTabs(menuCategoriesData?.categories || []),
    [menuCategoriesData],
  );

  useEffect(() => {
    setSelectedCategory(POS_ALL_CATEGORY_KEY);
  }, [restaurantId, selectedTimeSlot]);

  useEffect(() => {
    if (!hasPosCategory(categoryTabs, selectedCategory)) {
      setSelectedCategory(POS_ALL_CATEGORY_KEY);
    }
  }, [categoryTabs, selectedCategory]);

  const menuBySelectedCategory = useMemo(
    () => filterPosMenuByCategory(filteredMenu, selectedCategory),
    [filteredMenu, selectedCategory],
  );

  const onSelectCategory = (categoryKey) =>
    setSelectedCategory(String(categoryKey || POS_ALL_CATEGORY_KEY));
  const { getPromotionForMenuItem, getPromotionLabel } =
    useActiveMenuPromotions(restaurantId);
  const withDisplay = useMemo(() => {
    return (menuBySelectedCategory || []).map((it) => {
      const variants = Array.isArray(it._normalizedVariants)
        ? it._normalizedVariants
        : Array.isArray(it.servingVariants)
          ? it.servingVariants
          : [];
      const defaultVariant =
        it._defaultVariant ||
        variants.find((v) => v?.isDefault) ||
        (variants.length === 1 ? variants[0] : null);

      const prices = variants
        .map((v) => parseMenuPrice(v?.price))
        .filter((p) => p !== null);
      const minPrice = prices.length ? Math.min(...prices) : null;
      const maxPrice = prices.length ? Math.max(...prices) : null;

      const computedRange =
        !defaultVariant && minPrice !== null
          ? { min: minPrice, max: maxPrice ?? minPrice }
          : null;

      const displayPrice =
        parseMenuPrice(defaultVariant?.price) ??
        parseMenuPrice(it._displayPrice) ??
        parseMenuPrice(minPrice);

      const priceRange = it._priceRange || computedRange;
      const hasRange =
        !!priceRange &&
        priceRange.min !== priceRange.max &&
        priceRange.min !== null;

      const priceText = hasRange
        ? `${formatPrice(priceRange.min)} - ${formatPrice(priceRange.max)}`
        : displayPrice !== null
          ? formatPrice(displayPrice)
          : "Chưa có giá";

      const isByWeight =
        defaultVariant?.mode === "BY_WEIGHT" ||
        (defaultVariant?.sellUnit && defaultVariant.sellUnit !== "portion");
      const unit = isByWeight
        ? defaultVariant?.sellUnit || "kg"
        : it._displayUnit || "portion";
      const cookingOption = defaultVariant?.name || "";
      const activePromotion = getPromotionForMenuItem(it);
      const promotionLabel = getPromotionLabel(activePromotion);
      const availabilityOverride =
        availabilityOverrides[String(it.id)] || null;
      const baseStatus = String(
        it.status || it.availabilityStatus || "",
      ).toLowerCase();
      const isInventoryEmpty =
        it.inventoryStatus === MENU_ITEM_INVENTORY_STATUS.OUT_OF_STOCK;
      const isOutOfStock =
        availabilityOverride?.status === "out_of_stock" ||
        ["unavailable", "hidden"].includes(baseStatus) ||
        (!availabilityOverride &&
          (isInventoryEmpty || ["out_of_stock", "sold_out"].includes(baseStatus)));
      const canQuickAdd =
        !isByWeight &&
        variants.length <= 1 &&
        Boolean(defaultVariant?.key || it.defaultServingKey) &&
        parseMenuPrice(defaultVariant ? defaultVariant.price : displayPrice) !== null;
      return {
        ...it,
        _displayPrice: displayPrice,
        _priceText: priceText,
        _priceRange: priceRange,
        _defaultVariant: defaultVariant,
        _canQuickAdd: canQuickAdd,
        _unit: unit,
        _defaultCooking: cookingOption,
        _promotion: activePromotion,
        _promotionLabel: promotionLabel,
        _availabilityOverride: availabilityOverride,
        _isOutOfStock: isOutOfStock,
      };
    });
  }, [
    menuBySelectedCategory,
    getPromotionForMenuItem,
    getPromotionLabel,
    availabilityOverrides,
  ]);

  // Modal logic
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const openModal = useCallback((item) => {
    if (item?._isOutOfStock) return;
    setSelectedItem(item);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setSelectedItem(null);
  }, []);

  const addMenuItemToOrder = useCallback(
    (menuItem, options = {}) => {
      if (!menuItem || typeof addToOrder !== "function") return false;
      const latestItem = withDisplay.find((item) => item.id === menuItem.id);
      if ((latestItem || menuItem)._isOutOfStock) {
        showNotification("Món này đã hết. Vui lòng chọn món khác.", "warning");
        return false;
      }

      const {
        variant = null,
        quantity = 1,
        unit,
        note = "",
        price,
        proofImages = [],
        cookingOption,
        variantName,
        variantKey,
        servingKey,
      } = options;

      const resolvedPrice =
        parseMenuPrice(price) ??
        parseMenuPrice(variant?.price) ??
        parseMenuPrice(menuItem._displayPrice ?? menuItem.price);

      if (resolvedPrice === null) {
        showNotification("Món này chưa có giá bán.", "warning");
        return false;
      }
      const resolvedServingKey =
        servingKey || variant?.key || menuItem.defaultServingKey || menuItem._defaultVariant?.key;
      if (!resolvedServingKey) {
        showNotification("Món này chưa có định lượng bán hợp lệ.", "warning");
        return false;
      }

      const chosenUnit =
        unit ||
        (variant?.mode === "BY_WEIGHT"
          ? variant?.sellUnit || "kg"
          : "portion");

      const core = {
        id: menuItem?.id,
        dishId: menuItem?.id,
        menuId: menuItem?.menuId,
        categoryId: menuItem?.categoryId,
        name: menuItem?.name,
        image: menuItem?.thumbImage,
        thumbImage: menuItem?.thumbImage,
        price: resolvedPrice,
        defaultServingKey:
          menuItem?.defaultServingKey || menuItem?._defaultVariant?.key || "",
      };

      addToOrder({
        menuItem: core,
        cookingOption: cookingOption || variant?.name || variantName || "",
        variantName: variantName || cookingOption || variant?.name || "",
        variantKey: variantKey || variant?.key || "",
        servingKey: resolvedServingKey,
        unit: chosenUnit,
        note,
        quantity,
        price: resolvedPrice,
        proofImages: proofImages || [],
      });
      return true;
    },
    [addToOrder, showNotification, withDisplay],
  );

  const handleModalAdd = useCallback(
    (payload) => {
      const {
        menuItem,
        quantity = 1,
        cookingOption,
        variantName,
        variantKey,
        servingKey,
        unit,
        note,
        price,
        proofImages,
        variant,
      } = payload || {};

      const added = addMenuItemToOrder(menuItem, {
        variant: variant || null,
        variantName: variantName || cookingOption,
        variantKey,
        servingKey,
        unit,
        note,
        quantity,
        price,
        proofImages: proofImages || [],
        cookingOption,
      });
      if (added) closeModal();
    },
    [addMenuItemToOrder, closeModal],
  );

  const persistRecentSearch = useCallback(
    (value) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      setRecentSearches((prev) => {
        const next = [trimmed, ...(prev || []).filter((v) => v !== trimmed)];
        const capped = next.slice(0, 6);
        try {
          localStorage.setItem(recentKey, JSON.stringify(capped));
        } catch {}
        return capped;
      });
    },
    [recentKey],
  );

  const handleSearchChange = useCallback(
    (e) => {
      const value = e.target.value;
      setSearchValue(value);
      setSearchTerm?.(value);
      if (!showSuggestions) setShowSuggestions(true);
    },
    [setSearchTerm, showSuggestions],
  );

  const handleSearchBlur = useCallback(() => {
    hideTimerRef.current = setTimeout(() => {
      setShowSuggestions(false);
    }, 150);
  }, []);

  const handleSearchFocus = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setShowSuggestions(true);
  }, []);

  const handleSuggestionPick = useCallback(
    (value) => {
      setSearchValue(value);
      setSearchTerm?.(value);
      persistRecentSearch(value);
      setShowSuggestions(false);
    },
    [persistRecentSearch, setSearchTerm],
  );

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  return (
    <div className={cls.wrapper}>
      {/* HEADER AREA */}
      <div className={cls.header}>
        <div className={cls.headerLeft}>
          <h2 className={cls.title}>Thực đơn</h2>
        </div>

        <div className={cls.actions}>
          {/* Time Slot Select */}
          {Array.isArray(timeSlotOptions) && timeSlotOptions.length > 0 && (
            <div className={cls.selectWrapper}>
              <select
                className={cls.selectInput}
                value={selectedTimeSlot || ""}
                onChange={(e) => setSelectedTimeSlot(e.target.value || null)}
              >
                {timeSlotOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Search Box */}
          <div className={cls.searchBox}>
            <span className={cls.searchIcon}>
              <SearchIcon />
            </span>
            <input
              className={cls.searchInput}
              placeholder="Tìm kiếm món ăn..."
              value={searchValue}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  persistRecentSearch(searchValue);
                  setShowSuggestions(false);
                }
              }}
            />
            {showSuggestions &&
              (recentSearches.length > 0 || suggestions.length > 0) && (
                <div className={cls.searchDropdown}>
                  {suggestions.length > 0 && (
                    <div className={cls.searchSection}>
                      <div className={cls.searchSectionTitle}>Gợi ý</div>
                      {suggestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={cls.searchItem}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSuggestionPick(item.name)}
                        >
                          {item.thumbImage ? (
                            <img
                              src={item.thumbImage}
                              alt={item.name}
                              className={cls.searchThumb}
                            />
                          ) : (
                            <span className={cls.searchEmoji}>🍽️</span>
                          )}
                          <div className={cls.searchText}>
                            <span className={cls.searchName}>{item.name}</span>
                            {typeof item.basePrice === "number" && (
                              <span className={cls.searchMeta}>
                                {formatPrice(item.basePrice)}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {recentSearches.length > 0 && (
                    <div className={cls.searchSection}>
                      <div className={cls.searchSectionTitle}>Gần đây</div>
                      {recentSearches.map((value) => (
                        <button
                          key={value}
                          type="button"
                          className={cls.searchItem}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSuggestionPick(value)}
                        >
                          <span className={cls.searchEmoji}>🕘</span>
                          <div className={cls.searchText}>
                            <span className={cls.searchName}>{value}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
          </div>
        </div>
      </div>

      {/* TABS AREA */}
      <div className={cls.tabsScroll}>
        <div className={cls.tabs}>
          {categoryTabs.map((category) => (
            <button
              key={category.key}
              type="button"
              className={`${cls.tab} ${
                selectedCategory === category.key ? cls.tabActive : ""
              }`}
              onClick={() => onSelectCategory(category.key)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* MENU GRID */}
      <div className={cls.gridContainer}>
        <div className={cls.grid}>
          {withDisplay.map((item) => {
            const priceLabel =
              item._priceText ||
              (item._displayPrice !== null && item._displayPrice !== undefined
                ? formatPrice(item._displayPrice)
                : "Chưa có giá");
            const weightUnit =
              item._priceRange || !item._unit
                ? null
                : ["kg", "g"].includes(String(item._unit).toLowerCase())
                  ? String(item._unit).toLowerCase()
                  : null;
            const thumb = item.thumbImage;
            const emoji = item.emoji || "🍽️";
            const isOutOfStock = Boolean(item._isOutOfStock);

            return (
              <article
                key={item.id}
                className={`${cls.card} ${
                  isOutOfStock ? cls.cardOutOfStock : ""
                }`}
                data-menu-id={item.id}
              >
                {/* Image Area */}
                <div className={cls.cardImageWrapper}>
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.name}
                      className={cls.cardImg}
                      loading="lazy"
                    />
                  ) : (
                    <div className={cls.cardPlaceholder}>{emoji}</div>
                  )}
                  {isOutOfStock && (
                    <div className={cls.stockBadge}>Hết món</div>
                  )}
                  {!isOutOfStock &&
                    item._availabilityOverride?.status === "available" && (
                      <div className={cls.availableBadge}>Có lại</div>
                    )}
                  {item._promotionLabel && !isOutOfStock && (
                    <div
                      className={cls.promoBadge}
                      title={item._promotion?.name || "Ưu đãi"}
                    >
                      {item._promotionLabel}
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <div className={cls.cardContent}>
                  <h3 className={cls.cardName} title={item.name}>
                    {item._canQuickAdd && !isOutOfStock ? (
                      <button
                        type="button"
                        className={cls.cardDetails}
                        aria-label={`Tùy chọn món ${item.name}`}
                        onClick={() => openModal(item)}
                      >
                        {item.name}
                      </button>
                    ) : item.name}
                  </h3>
                  {item._promotion?.name && !isOutOfStock && (
                    <div className={cls.promoName}>{item._promotion.name}</div>
                  )}
                  {item.description && (
                    <p className={cls.cardDesc}>{item.description}</p>
                  )}
                  {isOutOfStock && (
                    <div className={cls.stockHint}>
                      Có thể đăng ký nhắc từ banner phía trên khi khách vẫn muốn
                      món này.
                    </div>
                  )}

                  <div className={cls.cardFooter}>
                    <div className={cls.priceTag}>
                      {priceLabel}
                      {weightUnit && (
                        <span className={cls.unit}> /{weightUnit}</span>
                      )}
                    </div>
                    {!isOutOfStock && (
                      <button
                        type="button"
                        className={item._canQuickAdd ? cls.quickAdd : cls.chooseItem}
                        aria-label={item._canQuickAdd ? `Thêm món ${item.name}` : `Chọn món ${item.name}`}
                        onClick={() => {
                          if (item._canQuickAdd) {
                            addMenuItemToOrder(item, { variant: item._defaultVariant });
                          } else {
                            openModal(item);
                          }
                        }}
                      >
                        {item._canQuickAdd ? "Thêm" : "Chọn"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <MenuItemModal
        isOpen={modalOpen}
        item={selectedItem}
        onAdd={handleModalAdd}
        onClose={closeModal}
      />
    </div>
  );
}
