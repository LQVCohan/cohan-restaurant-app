import { expect, test } from "./p1Fixtures.js";
import { TEST_RESTAURANT, TEST_USERS } from "../smoke/fixtures.js";
import { installSmokeApiMocks } from "../smoke/graphqlMocks.js";

const MANAGER_USER = {
  ...TEST_USERS.manager,
  __typename: "User",
  avatarUrl: null,
  verifiedAt: null,
  emailVerifiedAt: null,
  phoneVerifiedAt: null,
  wallet: null,
  refRestaurants: [],
  employmentType: null,
  department: null,
  positionTitle: null,
};

const RESTAURANT_NODE = {
  ...TEST_RESTAURANT,
  __typename: "Restaurant",
  brandId: null,
  initialSetup: null,
};

const STAFF_USER = {
  id: "test-staff-1",
  fullName: "Cohan Test Staff",
  employeeCode: "ST-001",
  department: "service",
  roleName: "staff",
  role: {
    id: "role-server",
    slug: "server",
    name: "Phục vụ",
    department: "service",
  },
  positionTitle: "Nhân viên phục vụ",
  employmentStatus: "WORKING",
  employmentType: "full_time",
  workingDays: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
  baseSalary: 8000000,
};

const CASHIER = {
  ...STAFF_USER,
  id: "test-cashier",
  fullName: "Mai Thu Ngân",
  employeeCode: "ST-002",
  department: "cashier",
  role: { id: "role-cashier", slug: "cashier", name: "Thu ngân", department: "cashier" },
  positionTitle: "Thu ngân",
};

const schedulePermissions = {
  canPublish: true,
  canApplyAutoSchedule: true,
  canEditDraftSchedule: true,
  canMakePublishedChange: true,
  canChangeShiftTime: true,
  canAddStaffToShift: true,
  canRemoveStaffFromShift: true,
  canDeleteShiftGroup: true,
  requiresChangeReason: false,
  requiresEmployeeNotification: false,
  isReadOnly: false,
  canReopen: false,
};

const makeSchedulingPolicy = () => ({
  id: "schedule-policy-p1",
  restaurantId: TEST_RESTAURANT.id,
  shiftTemplates: [
    {
      key: "morning",
      label: "Ca sáng",
      startTime: "08:00",
      endTime: "16:00",
      enabled: true,
      allowCrossDay: false,
    },
  ],
  laborRules: {
    respectWorkingDays: true,
    workingDaysRuleLevel: "warning",
    respectLeaveRequests: true,
    leaveConflictRuleLevel: "blocking",
    preventShiftOverlap: true,
    weeklyHoursCap: 40,
    recommendedWeeklyHoursCap: 40,
    weeklyHoursRuleLevel: "warning",
    maxShiftsPerDay: 2,
    maxShiftsPerDayRuleLevel: "warning",
    minRestHoursBetweenShifts: 8,
    minRestRuleLevel: "warning",
    maxConsecutiveWorkingDays: 6,
    hardMaxConsecutiveWorkingDays: 7,
    consecutiveDaysRuleLevel: "warning",
    allowManagerOverride: true,
    overrideRequiresReason: true,
  },
  scoringWeights: {},
  mandatoryShiftRoles: [],
  employmentTypePolicy: {},
  schedulingOperationalStartAt: null,
  firstWeekGracePolicy: {
    enabled: false,
    strategy: "none",
    appliedUntil: null,
  },
  availabilityRegistrationPolicy: {
    availabilityRegistrationMode: "optional",
    availabilityOpenDayOffset: 7,
    availabilityOpenTime: "08:00",
    availabilityCloseDayOffset: 2,
    availabilityCloseTime: "20:00",
    enabled: false,
    targetEmploymentTypes: ["part_time", "seasonal"],
    openDayOfWeek: 1,
    openTime: "08:00",
    closeDayOfWeek: 5,
    closeTime: "20:00",
    publishTargetDayOfWeek: 6,
    publishTargetTime: "10:00",
    timezone: "Asia/Ho_Chi_Minh",
    allowFullTimeUnavailableException: true,
    lateChangeRequiresApproval: true,
    treatMissingPartTimeSubmissionAsUnavailable: false,
    autoCreateWindow: false,
  },
  createdAt: "2026-06-26T00:00:00.000Z",
  updatedAt: "2026-06-26T00:00:00.000Z",
});

const corsHeadersFor = (route) => {
  const origin = route.request().headers().origin || "http://127.0.0.1:5173";
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    vary: "Origin",
  };
};

const fulfillOptions = (route) =>
  route.fulfill({ status: 204, headers: corsHeadersFor(route), body: "" });

const fulfillJson = (route, data) =>
  route.fulfill({
    status: 200,
    headers: { ...corsHeadersFor(route), "content-type": "application/json" },
    body: JSON.stringify(data),
  });

const makeShift = (overrides = {}) => ({
  id: "shift-p1-created",
  employeeId: STAFF_USER.id,
  employeeName: STAFF_USER.fullName,
  restaurantId: TEST_RESTAURANT.id,
  shiftType: "MORNING",
  startTime: "2026-06-30T01:00:00.000Z",
  endTime: "2026-06-30T09:00:00.000Z",
  status: "scheduled",
  notes: "",
  ...overrides,
});

const installManagerScheduleMocks = async (page, {
  initialShifts = [],
  staff = [STAFF_USER],
  mandatoryShiftRoles = [],
  permissions = schedulePermissions,
} = {}) => {
  await installSmokeApiMocks(page, { authRole: "manager" });
  let shifts = initialShifts;
  let publication = {
    id: "schedule-publication-p1",
    status: "draft",
    effectiveStatus: "draft",
    publishedAt: null,
    publishedBy: null,
    activatedAt: null,
    lockedAt: null,
    lockedBy: null,
    lockReason: null,
    closedAt: null,
    closedBy: null,
    closeReason: null,
    reopenedAt: null,
    reopenedBy: null,
    reopenReason: null,
    reopenCount: 0,
    reminderSentAt: null,
    lastChangedAt: null,
    permissions,
  };

  await page.route("**/graphql**", async (route) => {
    if (route.request().method() === "OPTIONS") return fulfillOptions(route);

    const payload = route.request().postDataJSON();
    const operationName = payload?.operationName || "";
    let data = {};

    switch (operationName) {
      case "Me":
      case "ScheduleScopeMe":
        data = { me: MANAGER_USER };
        break;
      case "AuthBusinessContext":
      case "ScheduleScopeRestaurants":
      case "GetRestaurants":
      case "ScopedRestaurants":
        data = {
          myBrandMemberships: [],
          refRestaurants: [],
          scopedRestaurants: {
            edges: [{ cursor: TEST_RESTAURANT.id, node: RESTAURANT_NODE }],
            pageInfo: { endCursor: TEST_RESTAURANT.id, hasNextPage: false },
          },
        };
        break;
      case "Notifications":
        data = { notifications: [] };
        break;
      case "UnreadNotificationCount":
        data = { unreadNotificationCount: 0 };
        break;
      case "MyBrands":
        data = { myBrands: [] };
        break;
      case "StaffList":
      case "ScheduleStaffShiftTypes":
        data = { staffList: staff.map((person) => ({
          ...person,
          __typename: "StaffPrivateProfile",
          shiftType: "fixed",
        })) };
        break;
      case "StaffShifts":
        data = { staffShifts: shifts };
        break;
      case "SchedulePublication":
        data = { schedulePublication: publication };
        break;
      case "ScheduleAckSummary":
        data = {
          scheduleAcknowledgementSummary: {
            totalAssignedStaff: 0,
            acknowledgedCount: 0,
            pendingCount: 0,
            changedAfterAcknowledgementCount: 0,
          },
        };
        break;
      case "ShiftAcknowledgements":
        data = { shiftAcknowledgements: [] };
        break;
      case "SchedulingPolicy":
        data = { schedulingPolicy: { ...makeSchedulingPolicy(), mandatoryShiftRoles } };
        break;
      case "ScheduleAvailabilityWindows":
        data = { availabilityWindows: [] };
        break;
      case "ScheduleAvailabilitySubmissions":
        data = { staffAvailabilitySubmissions: [] };
        break;
      case "ManagerShiftAttendances":
        data = { managerShiftAttendances: [] };
        break;
      case "ValidateShiftAssignment":
        data = {
          validateShiftAssignment: {
            ok: true,
            employeeId: STAFF_USER.id,
            restaurantId: TEST_RESTAURANT.id,
            score: 100,
            blockingErrors: [],
            warnings: [],
            metrics: {},
          },
        };
        break;
      case "CreateStaffShift": {
        const input = payload?.variables?.input || {};
        const created = makeShift({
          employeeId: input.employeeId || STAFF_USER.id,
          restaurantId: input.restaurantId || TEST_RESTAURANT.id,
          shiftType: input.shiftType || "MORNING",
          startTime: input.startTime || "2026-06-30T01:00:00.000Z",
          endTime: input.endTime || "2026-06-30T09:00:00.000Z",
          notes: input.notes || "",
        });
        shifts = [created];
        data = { createStaffShift: created };
        break;
      }
      case "CreateStaffShifts": {
        const added = payload.variables.inputs.map((input) => makeShift({
          ...input,
          id: `shift-${input.employeeId}`,
          employeeName: staff.find(({ id }) => id === input.employeeId)?.fullName,
        }));
        shifts = [...shifts, ...added];
        data = { createStaffShifts: { shifts: added, successCount: added.length, failedCount: 0, errors: [] } };
        break;
      }
      case "PublishSchedule":
        publication = {
          ...publication,
          status: "published",
          effectiveStatus: "published",
          publishedAt: "2026-06-30T02:00:00.000Z",
          publishedBy: MANAGER_USER.id,
          lastChangedAt: "2026-06-30T02:00:00.000Z",
          permissions: {
            ...schedulePermissions,
            canPublish: false,
            canReopen: true,
          },
        };
        data = { publishSchedule: publication };
        break;
      case "ReopenSchedule": {
        const input = payload?.variables?.input || {};
        publication = {
          ...publication,
          status: "revision_draft",
          effectiveStatus: "revision_draft",
          reopenedAt: "2026-06-30T03:00:00.000Z",
          reopenedBy: MANAGER_USER.id,
          reopenReason: input.reason || "P1 mở lại lịch để chỉnh sửa",
          reopenCount: Number(publication.reopenCount || 0) + 1,
          lastChangedAt: "2026-06-30T03:00:00.000Z",
          permissions: {
            ...schedulePermissions,
            canPublish: true,
            canReopen: false,
          },
        };
        data = { reopenSchedule: publication };
        break;
      }
      case "ScheduleChangeLogs":
        data = { scheduleChangeLogs: [] };
        break;
      case "AttendanceCorrectionRequests":
        data = { attendanceCorrectionRequests: [] };
        break;
      default:
        return route.fallback();
    }

    return fulfillJson(route, { data });
  });
};

const openManagerSchedulePage = async (page) => {
  await page.goto("/manager#schedules");
  await expect(
    page.getByRole("heading", { name: "Ca cố định theo ngày làm việc" }),
  ).toBeVisible();
};

const createOneShift = async (page) => {
  await page.getByRole("button", { name: "Tạo ca", exact: true }).click();
  await expect(page.getByText("Thêm ca làm việc")).toBeVisible();
  await page.locator(".staff-item", { hasText: STAFF_USER.fullName }).click();
  await page.getByRole("button", { name: "Tạo ca làm việc" }).click();
  await expect(page.getByText("Đã tạo ca cho 1 nhân viên.", { exact: true })).toBeVisible();
};

const publishCreatedSchedule = async (page) => {
  await page.locator(".btn-publish").click();

  const dialog = page.getByRole("dialog", { name: "Xác nhận công bố lịch" });
  await expect(dialog).toBeVisible();
  await dialog.locator('input[type="checkbox"]').check();
  await dialog.getByRole("button", { name: "Công bố lịch", exact: true }).click();
  await expect(page.getByText("Đã công bố lịch làm việc và thông báo đến nhân viên liên quan.", { exact: true })).toBeVisible();
};

const shiftInCurrentWeek = () => {
  const start = new Date();
  start.setHours(8, 0, 0, 0);
  const end = new Date(start);
  end.setHours(16);
  return makeShift({ startTime: start.toISOString(), endTime: end.toISOString() });
};

test("mobile schedule opens staffing for the affected shift and clears the gap after adding a cashier", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const shift = shiftInCurrentWeek();
  await installManagerScheduleMocks(page, {
    initialShifts: [shift],
    staff: [STAFF_USER, CASHIER],
    mandatoryShiftRoles: ["server", "cashier"],
  });
  await openManagerSchedulePage(page);

  const gap = page.getByText("1 ca cần bổ sung nhân sự", { exact: true });
  await gap.click();
  const addStaff = page.getByRole("button", { name: /Thêm người vào ca/ });
  await expect(addStaff).toBeVisible();
  expect((await addStaff.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator(".schedule-staffing-gaps")).toContainText("Thu ngân");
  await expect(page.locator(".schedule-understaffed-guidance")).toHaveCount(0);
  await addStaff.click();
  const detail = page.getByRole("dialog").filter({ hasText: "Chi tiết ca làm việc" });
  const pickerHeading = detail.getByRole("heading", { name: "Thêm nhân sự" });
  await expect(pickerHeading).toBeFocused();
  await expect(pickerHeading).toBeInViewport();
  await expect(detail.locator(".candidate", { hasText: CASHIER.fullName })).toContainText("Ưu tiên");
  await detail.getByRole("button", { name: `Thêm ${CASHIER.fullName} vào ca` }).click();
  const save = page.waitForRequest((request) =>
    request.method() === "POST" &&
    /graphql/.test(request.url()) &&
    request.postDataJSON()?.operationName === "CreateStaffShifts",
  );
  await detail.getByRole("button", { name: "Lưu 1 nhân viên", exact: true }).click();
  expect((await save).postDataJSON().variables.inputs).toMatchObject([{
    restaurantId: TEST_RESTAURANT.id,
    employeeId: CASHIER.id,
    startTime: shift.startTime,
  }]);
  await expect(gap).toHaveCount(0);
  await expect(page.locator(".shift-card", { hasText: "2 nhân sự" })).toBeVisible();
});

test("staffing shortcut respects view-only scheduling permissions", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await installManagerScheduleMocks(page, {
    initialShifts: [shiftInCurrentWeek()],
    mandatoryShiftRoles: ["server", "cashier"],
    permissions: { ...schedulePermissions, canAddStaffToShift: false, isReadOnly: true },
  });
  await openManagerSchedulePage(page);
  await page.getByText("1 ca cần bổ sung nhân sự", { exact: true }).click();
  await expect(page.getByRole("button", { name: /Thêm người vào ca/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Xem ca/ }).click();
  const detail = page.getByRole("dialog").filter({ hasText: "Chi tiết ca làm việc" });
  await expect(detail).toBeVisible();
  await expect(detail.getByRole("heading", { name: "Thêm nhân sự" })).toHaveCount(0);
});

test.describe("P1 manager schedule", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-06-30T00:00:00.000Z"));
  });

  test("manager opens schedule workspace without hidden backend errors", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);

    await expect(page.getByRole("button", { name: "Tạo ca", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Theo tuần" })).toHaveAttribute("aria-pressed", "true");
    backendGuard.assertNoBackendErrors("manager schedule workspace");
  });

  test("manager opens create shift modal and selects staff without hidden backend errors", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);

    await page.getByRole("button", { name: "Tạo ca", exact: true }).click();
    await expect(page.getByText("Thêm ca làm việc")).toBeVisible();

    const staffRow = page.locator(".staff-item", {
      hasText: STAFF_USER.fullName,
    });
    await expect(staffRow).toBeVisible();
    backendGuard.clear();
    await staffRow.click();
    await expect(
      page.locator(".staff-item.selected", { hasText: STAFF_USER.fullName }),
    ).toBeVisible();
    backendGuard.assertNoBackendErrors("manager schedule create shift modal");
  });

  test("manager sees validation before creating a shift without selected staff", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);

    await page.getByRole("button", { name: "Tạo ca", exact: true }).click();
    await expect(page.getByText("Thêm ca làm việc")).toBeVisible();

    backendGuard.clear();
    await page.getByRole("button", { name: "Tạo ca làm việc" }).click();
    await expect(page.locator(".submit-error")).toContainText(
      "Cần chọn ít nhất một nhân viên cho ca làm.",
    );
    backendGuard.assertNoBackendErrors(
      "manager schedule empty create shift validation",
    );
  });

  test("manager creates a shift and sees it after refetch without hidden backend errors", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);

    backendGuard.clear();
    await createOneShift(page);
    await expect(
      page.locator(".shift-card", { hasText: "1 nhân sự" }),
    ).toBeVisible();
    backendGuard.assertNoBackendErrors("manager schedule create shift success");
  });

  test("manager publishes a created schedule without hidden backend errors", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);
    await createOneShift(page);

    backendGuard.clear();
    await publishCreatedSchedule(page);
    await expect(page.locator(".schedule-status-badge")).toContainText(
      "Đã công bố",
    );
    backendGuard.assertNoBackendErrors("manager schedule publish");
  });

  test("manager reopens a published schedule without hidden backend errors", async ({
    page,
    backendGuard,
  }) => {
    await installManagerScheduleMocks(page);
    await openManagerSchedulePage(page);
    await createOneShift(page);
    await publishCreatedSchedule(page);

    backendGuard.clear();
    await page.getByRole("button", { name: "Mở lại để chỉnh sửa" }).click();

    const dialog = page.getByRole("dialog", {
      name: "Mở lại lịch đã công bố?",
    });
    await expect(dialog).toBeVisible();
    await dialog
      .getByPlaceholder("Nhập lý do mở lại lịch để chỉnh sửa...")
      .fill("P1 cần chỉnh lịch sau khi công bố");
    await dialog.getByRole("button", { name: "Xác nhận mở lại" }).click();

    await expect(page.getByText("Đã mở lại lịch để chỉnh sửa. Các thay đổi sẽ được gửi khi công bố lại.", { exact: true })).toBeVisible();
    await expect(page.locator(".btn-publish")).toContainText("Công bố lại");
    backendGuard.assertNoBackendErrors("manager schedule reopen");
  });
});
