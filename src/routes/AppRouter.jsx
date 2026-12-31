import React, { Suspense, lazy, useEffect, useContext } from "react";
import { Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

import Home from "../components/Customer/Homepage_Client/Home";
import Login from "../components/Login";

import ForbiddenPage from "../pages/ForbiddenPage";

import MainLayout from "../layouts/MainLayout";
import { hasAllowedRole, resolveRoleName } from "@/routes/routeGuard";
import {
  canAccessRoute,
  getDefaultPathForRole,
  STAFF_KITCHEN_ROLES,
  STAFF_OPERATIONAL_ROLES,
  STAFF_ORDER_ROLES,
  STAFF_SHARED_ROLES,
} from "@/utils/frontendRoleAccess";

import { isAccountVerified } from "@/utils/accountVerification";

const VerifyEmailPending = lazy(() => import("../pages/VerifyEmailPending"));
const BusinessOwnerRegisterPage = lazy(() => import("../pages/BusinessOwnerRegisterPage.jsx"));
const VerifyEmailConfirm = lazy(() => import("../pages/VerifyEmailConfirm"));
const VerifyAccountConfirm = lazy(() => import("../pages/VerifyAccountConfirm"));
const RestaurantsList = lazy(() => import("../components/Customer/RestaurantList/RestaurantList"));
const CombosPage = lazy(() => import("@/components/Customer/Combos/CombosPage"));
const RestaurantDetail = lazy(() => import("../components/Customer/RestaurantDetail/RestaurantDetail"));
const TableBooking = lazy(() => import("../components/Customer/TableBooking/TableBooking"));
const OrdersPage = lazy(() => import("../components/Customer/OrdersManagement/OrdersPage"));
const ProfilePage = lazy(() => import("../components/Customer/Profile/ProfilePage"));
const OrderTrackingPage = lazy(() => import("../components/Customer/OrderTracking/OrderTrackingPage"));
const PublicOrderTrackingPage = lazy(() => import("../components/Customer/OrderTracking/PublicOrderTrackingPage"));
const RestaurantMenu = lazy(() => import("@/components/Customer/RestaurantMenu/RestaurantMenu"));
const OwnerProfilePage = lazy(() => import("../components/Customer/OwnerProfilePage/OwnerProfilePage.jsx"));
const ForYou = lazy(() => import("@/components/Customer/ForYou/ForYou"));
const SearchPage = lazy(() => import("../pages/SearchPage.jsx"));
const ContactPage = lazy(() => import("@/pages/ContactPage.jsx"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage.jsx"));
const CartPage = lazy(() => import("@/pages/CartPage.jsx"));
const WalletPage = lazy(() => import("@/pages/WalletPage.jsx"));
const TableCurrentSessionPage = lazy(() => import("@/components/Customer/TableCurrentSession/TableCurrentSessionPage"));
const ReservationChangeReviewPage = lazy(() => import("@/components/Dashboard_Manager/Reservations/ReservationChangeReviewPage"));
const Dashboard = lazy(() => import("../components/Dashboard_Manager/Dashboard/Dashboard"));
const ManagerLayout = lazy(() => import("../layouts/ManagerLayout"));
const StaffLayout = lazy(() => import("../layouts/StaffLayout"));
const FloorPlanDesigner = lazy(() => import("@/components/Dashboard_Manager/Table/FloorPlanDesigner"));
const StaffOrdering = lazy(() => import("../components/Staff/StaffOrderingScoped"));
const StaffKitchenPage = lazy(() => import("@/components/Staff/StaffKitchenPage"));
const StaffPerformancePage = lazy(() => import("@/components/Staff/StaffPerformance/StaffPerformancePage"));
const StaffSchedulePage = lazy(() => import("@/components/Staff/components/StaffSchedulePage"));
const StaffLeavePage = lazy(() => import("@/components/Staff/StaffLeavePage"));
const StaffAttendancePage = lazy(() => import("@/components/Staff/StaffAttendancePage"));
const StaffDashboardPage = lazy(() => import("@/components/Staff/StaffDashboardPage"));
const StaffPayslipsPage = lazy(() => import("@/components/Staff/StaffPayslipsPage"));
const StaffProfilePage = lazy(() => import("@/components/Staff/StaffProfilePage"));
const StaffNotificationsPage = lazy(() => import("@/components/Staff/StaffNotificationsPage"));
const StaffCommunicationPage = lazy(() => import("@/components/Staff/StaffCommunicationPage"));
const StaffSettingsPage = lazy(() => import("@/components/Staff/StaffSettingsPage"));
const CouponPage = lazy(() => import("@/components/Customer/CouponManagement/CouponPage"));
const FavoritePage = lazy(() => import("@/components/Customer/FavoritePage/FavoritePage"));
const AddressPage = lazy(() => import("@/components/Customer/AddressPage/AddressPage"));
const HelpPage = lazy(() => import("@/components/Customer/HelpPage/HelpPage"));
const VRViewer = lazy(() => import("@/components/Customer/VRViewer/VRViewer"));
const NotificationsPage = lazy(() => import("@/components/Customer/NotifyModal/NotificationsPage"));
const AiHandoffInbox = lazy(() => import("@/components/communication/AiHandoffInbox"));
const POSLayout = lazy(() =>
  import("@/components/Dashboard_Manager/POS/components/pos/POSLayout"),
);
const FoodDetail = lazy(() =>
  import("@/components/Customer/Food/FoodDetailV2"),
);
const TableQrScannerPage = lazy(() =>
  import("@/components/Customer/TableQrScanner/TableQrScannerPage"),
);
const ManagerRestaurantInfoManagement = lazy(() =>
  import(
    "@/components/Dashboard_Manager/RestaurantInfo/RestaurantInfoManagement.jsx"
  ).then((module) => ({ default: module.ManagerRestaurantInfoManagement })),
);
const AdminRestaurantInfoManagement = lazy(() =>
  import(
    "@/components/Dashboard_Manager/RestaurantInfo/RestaurantInfoManagement.jsx"
  ).then((module) => ({ default: module.AdminRestaurantInfoManagement })),
);

const useAuth = () => {
  const {
    token,
    user,
    loading,
    isAuthenticated,
    sessionState,
    sessionWarning,
  } = useContext(AuthContext);
  const role = resolveRoleName(user);
  const accountVerified = isAccountVerified(user);
  return {
    token,
    role,
    accountVerified,
    loading,
    sessionState,
    sessionWarning,
    isAuthenticated,
  };
};

export const PrivateRoute = ({
  children,
  allowedRoles,
  requireVerifiedEmail = false,
  authState,
}) => {
  const fallbackAuthState = useAuth();
  const {
    token,
    role,
    accountVerified,
    loading,
    sessionState,
    sessionWarning,
    isAuthenticated,
  } = authState || fallbackAuthState;
  const location = useLocation();
  const isRestoringSession = token && sessionState === "restoring";
  const waitingForResolvedUser =
    Boolean(token) && (role == null || !isAuthenticated);

  if (loading || isRestoringSession || waitingForResolvedUser) return null;

  if (token && sessionState === "network_unstable") {
    return (
      <div className="min-h-[40vh] w-full flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-medium text-amber-700">
          {sessionWarning ||
            "Mạng không ổn định. Đang chờ xác minh phiên đăng nhập..."}
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    !hasAllowedRole(allowedRoles, role) ||
    !canAccessRoute(role, location.pathname)
  ) {
    return <Navigate to={getDefaultPathForRole(role)} replace />;
  }

  if (requireVerifiedEmail && !accountVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return children;
};

const CustomerLayout = () => (
  <MainLayout>
    <Outlet />
  </MainLayout>
);

const StaffAwareNotificationsRoute = () => {
  const { user } = useContext(AuthContext);
  const role = resolveRoleName(user);
  if (STAFF_OPERATIONAL_ROLES.has(role)) {
    return <Navigate to="/staff/notifications" replace />;
  }
  return <NotificationsPage />;
};

const StaffAwareProfileRoute = () => {
  const { user } = useContext(AuthContext);
  const role = resolveRoleName(user);
  if (STAFF_OPERATIONAL_ROLES.has(role)) {
    return <Navigate to="/staff/profile" replace />;
  }
  return <ProfilePage />;
};

const AccountScopedRedirect = ({ basePath }) => {
  const { user } = useContext(AuthContext);
  const userId = user?.id || user?._id;
  return userId ? (
    <Navigate to={`${basePath}/${userId}`} replace />
  ) : (
    <Navigate to="/login" replace />
  );
};

const LogoutHandler = () => {
  const { logout } = useContext(AuthContext);
  useEffect(() => {
    logout?.();
  }, [logout]);
  return null;
};

const withPrivateRoute = (
  children,
  allowedRoles,
  requireVerifiedEmail = true,
) => (
  <PrivateRoute
    allowedRoles={allowedRoles}
    requireVerifiedEmail={requireVerifiedEmail}
  >
    {children}
  </PrivateRoute>
);

const withLazyRoute = (children) => (
  <Suspense fallback={<p role="status" className="route-loading">Đang tải trang…</p>}>{children}</Suspense>
);
const withStaffLayout = (children) => <StaffLayout>{children}</StaffLayout>;

const StaffEntryRedirect = () => {
  const { user } = useContext(AuthContext) || {};
  return <Navigate to={getDefaultPathForRole(user)} replace />;
};

const AppRouter = () => withLazyRoute(
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/business/register" element={<BusinessOwnerRegisterPage />} />
    <Route path="/verify-email" element={<VerifyEmailPending />} />
    <Route path="/verify-email/confirm" element={<VerifyEmailConfirm />} />
    <Route
      path="/verify-phone/confirm"
      element={<VerifyAccountConfirm forcedChannel="SMS" />}
    />
    <Route path="/verify-account/confirm" element={<VerifyAccountConfirm />} />
    <Route path="/403" element={<ForbiddenPage />} />
    <Route path="/logout" element={<LogoutHandler />} />
    <Route path="/preview/restaurant/:id" element={<RestaurantDetail />} />
    <Route path="/track-order/:trackingToken" element={<PublicOrderTrackingPage />} />

    <Route
      path="/staff"
      element={withPrivateRoute(
        <StaffEntryRedirect />,
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/dashboard"
      element={withPrivateRoute(
        withStaffLayout(<StaffDashboardPage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/orders"
      element={withPrivateRoute(
        withStaffLayout(<StaffOrdering />),
        STAFF_ORDER_ROLES,
      )}
    />
    <Route
      path="/staff/reservation-changes"
      element={withPrivateRoute(
        withStaffLayout(<ReservationChangeReviewPage />),
        STAFF_ORDER_ROLES,
      )}
    />
    <Route
      path="/staff/kitchen"
      element={withPrivateRoute(
        withStaffLayout(<StaffKitchenPage />),
        STAFF_KITCHEN_ROLES,
      )}
    />
    <Route
      path="/staff/performance"
      element={withPrivateRoute(
        withStaffLayout(<StaffPerformancePage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/schedule"
      element={withPrivateRoute(
        withStaffLayout(<StaffSchedulePage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/attendance"
      element={withPrivateRoute(
        withStaffLayout(<StaffAttendancePage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/leave"
      element={withPrivateRoute(
        withStaffLayout(<StaffLeavePage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/profile"
      element={withPrivateRoute(
        withStaffLayout(<StaffProfilePage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/notifications"
      element={withPrivateRoute(
        withStaffLayout(<StaffNotificationsPage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/contacts"
      element={withPrivateRoute(
        withStaffLayout(<StaffCommunicationPage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/ai-handoff"
      element={withPrivateRoute(
        withStaffLayout(<AiHandoffInbox />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/payslips"
      element={withPrivateRoute(
        withStaffLayout(<StaffPayslipsPage />),
        STAFF_SHARED_ROLES,
      )}
    />
    <Route
      path="/staff/settings"
      element={withPrivateRoute(
        withStaffLayout(<StaffSettingsPage />),
        STAFF_SHARED_ROLES,
      )}
    />

    <Route
      path="/manager"
      element={withPrivateRoute(
        <ManagerLayout />,
        ["manager", "admin", "hr", "accountant"],
      )}
    />
    <Route
      path="/manager/dashboard/POS"
      element={withPrivateRoute(withLazyRoute(<POSLayout />), [
        "manager",
        "admin",
      ])}
    />
    <Route
      path="/manager/floor-map/:restaurantId"
      element={withPrivateRoute(
        <FloorPlanDesigner />,
        ["manager", "admin"],
        false,
      )}
    />
    <Route
      path="/manager/reservation-changes"
      element={withPrivateRoute(
        <Navigate to="/manager#reservation-changes" replace />,
        ["manager", "admin"],
      )}
    />
    <Route
      path="/manager/performance"
      element={withPrivateRoute(
        <Navigate to="/manager#staff" replace />,
        ["manager", "admin"],
      )}
    />
    <Route
      path="/manager/restaurants/categories"
      element={withPrivateRoute(
        withLazyRoute(<ManagerRestaurantInfoManagement />),
        ["manager", "admin"],
      )}
    />
    <Route
      path="/admin/restaurants/categories"
      element={withPrivateRoute(
        withLazyRoute(<AdminRestaurantInfoManagement />),
        ["admin"],
      )}
    />
    <Route
      path="/admin/dashboard"
      element={withPrivateRoute(<Dashboard />, ["admin"])}
    />

    <Route
      path="/users"
      element={withPrivateRoute(
        <Navigate to="/manager#rbac" replace />,
        ["admin"],
      )}
    />
    <Route
      path="/settings"
      element={withPrivateRoute(
        <Navigate to="/manager#settings" replace />,
        ["admin"],
      )}
    />
    <Route
      path="/employees"
      element={withPrivateRoute(
        <Navigate to="/manager#staff" replace />,
        ["admin", "manager"],
      )}
    />
    <Route
      path="/inventory"
      element={withPrivateRoute(
        <Navigate to="/manager#inventory" replace />,
        ["admin", "manager"],
      )}
    />
    <Route
      path="/reservations"
      element={withPrivateRoute(
        <Navigate to="/manager#reservation-changes" replace />,
        ["admin", "manager"],
      )}
    />
    <Route
      path="/promotions"
      element={withPrivateRoute(
        <Navigate to="/manager#promotions" replace />,
        ["admin", "manager"],
      )}
    />
    <Route
      path="/analytics"
      element={withPrivateRoute(
        <Navigate to="/manager#analytics" replace />,
        ["admin", "manager"],
      )}
    />

    <Route element={<CustomerLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route
        path="/owner/:id"
        element={withPrivateRoute(<OwnerProfilePage />, ["manager", "admin"])}
      />
      <Route
        path="/for-you"
        element={withPrivateRoute(<ForYou />, ["customer"])}
      />
      <Route path="/cart" element={<CartPage />} />
      <Route
        path="/wallet"
        element={withPrivateRoute(<WalletPage />, ["customer"])}
      />
      <Route
        path="/orders"
        element={withPrivateRoute(<OrdersPage />, [
          "customer",
          "manager",
          "admin",
        ])}
      />
      <Route
        path="/track-delivery/:orderId"
        element={withPrivateRoute(<OrderTrackingPage />, [
          "customer",
          "manager",
          "admin",
        ])}
      />
      <Route path="/restaurants" element={<RestaurantsList />} />
      <Route path="/combos" element={<CombosPage />} />
      <Route path="/restaurant/:id" element={<RestaurantDetail />} />
      <Route path="/restaurant/:id/layout" element={<TableBooking />} />
      <Route
        path="/scan-table"
        element={withLazyRoute(<TableQrScannerPage />)}
      />
      <Route
        path="/table/:restaurantId/:tableId"
        element={<TableCurrentSessionPage />}
      />
      <Route path="/vr/table/:tableId" element={<VRViewer />} />
      <Route path="/cus-menu" element={<RestaurantMenu />} />
      <Route
        path="/checkout"
        element={withPrivateRoute(<CheckoutPage />, ["customer"])}
      />
      <Route
        path="/food/:foodId"
        element={withLazyRoute(<FoodDetail />)}
      />
      <Route
        path="/vouchers/:id"
        element={<Navigate to="/restaurants" replace />}
      />
      <Route
        path="/coupons"
        element={withPrivateRoute(<CouponPage />, [
          "customer",
          "manager",
          "admin",
        ])}
      />
      <Route path="/coupons/:restaurantId" element={<CouponPage />} />
      <Route
        path="/favorites"
        element={withPrivateRoute(
          <AccountScopedRedirect basePath="/favorites" />,
          ["customer", "manager", "admin"],
        )}
      />
      <Route
        path="/favorites/:id"
        element={withPrivateRoute(<FavoritePage />, [
          "customer",
          "manager",
          "admin",
        ])}
      />
      <Route
        path="/address-book"
        element={withPrivateRoute(
          <AccountScopedRedirect basePath="/address-book" />,
          ["customer", "manager", "admin"],
        )}
      />
      <Route
        path="/address-book/:id"
        element={withPrivateRoute(<AddressPage />, [
          "customer",
          "manager",
          "admin",
        ])}
      />
      <Route
        path="/help-center"
        element={withPrivateRoute(
          <AccountScopedRedirect basePath="/help-center" />,
          ["customer", "manager", "admin"],
          false,
        )}
      />
      <Route path="/help-center/:id" element={<HelpPage />} />
      <Route
        path="/notifications"
        element={withPrivateRoute(<StaffAwareNotificationsRoute />, [
          "customer",
          "admin",
          "manager",
          ...STAFF_OPERATIONAL_ROLES,
        ])}
      />
      <Route
        path="/profile"
        element={withPrivateRoute(<StaffAwareProfileRoute />, [
          "customer",
          "admin",
          "manager",
          ...STAFF_OPERATIONAL_ROLES,
        ])}
      />
    </Route>

    <Route path="*" element={<Navigate to="/403" replace />} />
  </Routes>
);

export default AppRouter;
