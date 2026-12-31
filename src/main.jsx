import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/AiChefConciergeGenerated.css";
import "./components/Customer/Food/FoodDetail.polish.css";
import "./styles/ManagerTypography.css";
import "./styles/ManagerTypographySystemOverride.css";
import "./styles/PayrollStorageTheme.css";
import "./styles/PayrollManagerPresentation.css";
import "./styles/PayrollManagerFinalPolish.css";
import "./styles/PromotionManagerOperationsUX.css";
import "./styles/PromotionModalViewportFix.css";
import "./styles/TableManagerSageUX.css";
import "./styles/TableManagerModalRepair.css";
import "./styles/Table3DModalResponsive.css";
import "./styles/Table3DModalHeaderCompact.css";
import "./styles/Table3DModalWorkflow.css";
import "./styles/TableARNestedModals.css";
import "./styles/Table3DToolbarMobileFix.css";
import "./styles/TableCameraPreviewRepair.css";
import "./components/common/AiChatbotWidgetInlineSuggestions.css";
import "./components/Customer/Combos/CombosModalViewportFix.scss";
import "./styles/AiChatbotFeedbackControls.css";
import "./utils/staffPerformanceGlobalFormat.js";

import App from "./App.jsx";
import "./styles/RbacPayrollTheme.css";
import "./styles/RbacCompactLayout.css";
import "./styles/HrSageTheme.css";
import "./styles/HrControlsTheme.css";
import "./styles/HrBoardCardsTheme.css";
import "./styles/HrSubpagesPolish.css";
import "./styles/OrderManagerColorPolish.css";
import "./styles/OrderManagerModalTheme.css";
import "./styles/OrderSettingsModalBeauty.css";
import "./components/Dashboard_Manager/Table/TableManagementPolish.scss";
import "./components/Dashboard_Manager/Table/TableManagementFinalQC.scss";
import "./components/Dashboard_Manager/Table/TableWorkflowModalPremium.scss";
import "./components/Dashboard_Manager/Table/TableWorkflowFinalPolish.scss";
import "./components/Dashboard_Manager/Table/TableWorkflowModalOverlapFix.scss";
import "./components/Dashboard_Manager/Table/TableDetailModalTabs.scss";
import "./components/Dashboard_Manager/Table/TableDetailOrderSummary.css";
import "./styles/AiChatbotMessageAvatars.scss";
import "./styles/CohanBrandIdentity.css";
import "./styles/AiChatbotRoleAvatars.css";
import "./layouts/ManagerSageSurfaceOverrides.css";
import "./styles/AttendanceManagerVisualFix.css";
import "./components/Dashboard_Manager/Account/ManagerAccountCenterPolish.scss";
import "./styles/ManagerDarkModeFinal.scss";
import "./styles/MobileAuthTableExperience.css";
import "./styles/ManagerMobileRefinement.css";
import "./styles/TableManagerMobileActionFix.css";
import "./styles/RestaurantProfileHoursResponsiveFix.css";
import "./components/Dashboard_Manager/RestaurantInfo/RestaurantInfoUnifiedPage.css";
import "./components/Dashboard_Manager/RestaurantInfo/RestaurantInfoPremiumLayout.css";
import "./components/Dashboard_Manager/RestaurantInfo/RestaurantPreviewPolish.css";
import "./components/Customer/RestaurantDetail/RestaurantPreviewFrameFix.scss";
import "./styles/CustomerReviewExperienceUpgrade.css";
import "./components/Dashboard_Manager/Staff/components/Attendance/OvertimePanelPolicyPolish.scss";
import "./components/Dashboard_Manager/Table/TableManagementCanvasSync.css";
import "./components/Dashboard_Manager/Table/TableManagementMergePickerFix.css";
import "./components/Dashboard_Manager/Table/TableCustomerProfilesEnhancement.css";
import "./styles/TableEmptyStatePremium.css";
import "./styles/MergedTableLifecycleUi.css";
import "./styles/Table3DMainModalRepair.css";
import "./styles/Table3DModalContentSafety.css";
import "./styles/AuthRecoveryAndFacebook.css";
import { applyChatThreadToolbarStyle } from "./utils/chatThreadToolbarStyle";
import { installRbacVietnameseLabels } from "./utils/rbacVietnameseLabels";
import { installTablePromotionSearch } from "./utils/installTablePromotionSearch";
import { installTableMergePickerTrigger } from "./utils/installTableMergePickerTrigger";
import { installTableDetailModalTabs } from "./utils/installTableDetailModalTabs";
import { installTableDetailOrderSummary } from "./utils/installTableDetailOrderSummary";
import { installMergedTableCustomerProfiles } from "./utils/installMergedTableCustomerProfiles";
import { installMergedTableLifecycleUi } from "./utils/installMergedTableLifecycleUi";
import { installTableEmptyStateEnhancement } from "./utils/installTableEmptyStateEnhancement";
import { installGuidedAiCaptureCards } from "./utils/installGuidedAiCaptureCards";
import { installAiChatbotMenuSuggestionLifecycle } from "./utils/installAiChatbotMenuSuggestionLifecycle";
import { installAiChatbotQuestionAutoScroll } from "./utils/installAiChatbotQuestionAutoScroll";
import { installMobileHomeVisualQc } from "./utils/installMobileHomeVisualQc";
import { installAuthRecoveryAndFacebook } from "./utils/installAuthRecoveryAndFacebook";
import { installHeroFoodVisualGuard } from "./utils/installHeroFoodVisualGuard";
import { installFoodDetailVietnameseCopy } from "./utils/installFoodDetailVietnameseCopy";
import { installReservationHistoryReportFixes } from "./utils/installReservationHistoryReportFixes";
import { installReportPages26To29Ui } from "./utils/installReportPages26To29Ui";
import { installCustomerReviewOwnerActions } from "./utils/installCustomerReviewOwnerActions";
import { installCustomerMenuRestaurantCombos } from "./utils/installCustomerMenuRestaurantCombos";
import { installBackupChecklistClarity } from "./utils/installBackupChecklistClarity";
import { installBackupConflictFriendlyLabels } from "./utils/installBackupConflictFriendlyLabels";
import { installStaffReservationQrScannerEntry } from "./utils/installStaffReservationQrScannerEntry";
import { installPosPaymentModalEnhancement } from "./utils/installPosPaymentModalEnhancement";
import { installAttendanceWordingTuning } from "./components/Dashboard_Manager/Staff/components/Attendance/AttendanceWordingTuning";
import "./styles/ResponsiveFoundation.css";
import "./styles/CustomTableBuilderResponsiveFix.css";
import "./styles/GuidedAiCaptureCards.css";
import "./styles/AiTableMetadataSimplification.css";
import "./styles/AvailabilitySnapshotOverlayLight.css";
import "./styles/AiChatbotMenuSelectionPolish.css";
import "./styles/StaffKitchenCompactHeader.css";
import "./styles/StaffHeaderProfessional.css";
import "./styles/TodayMealAiLauncherPremium.css";
import "./styles/AiChatbotConversationCalm.css";
import "./styles/AiChatbotCompactMenuSuggestions.css";
import "./styles/MobileHomeResponsivePolish.css";
import "./styles/MobileHomeVisualQc.css";
import "./styles/MobileCustomerExperienceQc.css";
import "./styles/ReservationHistoryReportFixes.css";
import "./components/Customer/TableQrScanner/TableQrScannerPage.refinements.scss";
import "./styles/MobileQrScannerShell.css";
import "./styles/ShiftDetailModalWorkspace.css";
import "./styles/MenuManagerCompactListFix.css";
import "./styles/CustomerMenuCardLayoutRepair.css";
import "./styles/CustomerMenuRestaurantCombos.css";
import "./styles/BackupChecklistClarity.css";
import "./styles/BackupConflictFriendly.css";
import "./styles/StaffReservationQrScannerEntry.css";
import "./styles/PosPaymentModalUpgrade.css";
import "./styles/ServiceWorkspace.css";

const normalizeLegacyManagerHash = () => {
  if (
    window.location.pathname.startsWith("/manager") &&
    window.location.hash === "#storage"
  ) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#inventory`,
    );
  }
};

normalizeLegacyManagerHash();
window.addEventListener("hashchange", normalizeLegacyManagerHash);

installRbacVietnameseLabels();
applyChatThreadToolbarStyle();
installTablePromotionSearch();
installTableMergePickerTrigger();
installTableDetailModalTabs();
installTableDetailOrderSummary();
installMergedTableCustomerProfiles();
installMergedTableLifecycleUi();
installTableEmptyStateEnhancement();
installGuidedAiCaptureCards();
installAiChatbotMenuSuggestionLifecycle();
installAiChatbotQuestionAutoScroll();
installMobileHomeVisualQc();
installAuthRecoveryAndFacebook();
installHeroFoodVisualGuard();
installFoodDetailVietnameseCopy();
installReservationHistoryReportFixes();
installReportPages26To29Ui();
installCustomerReviewOwnerActions();
installCustomerMenuRestaurantCombos();
installBackupChecklistClarity();
installBackupConflictFriendlyLabels();
installStaffReservationQrScannerEntry();
installAttendanceWordingTuning();
installPosPaymentModalEnhancement();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
