// Khớp hoàn toàn với backend/src/flags.js để học viên nộp trực tiếp lên VulnLab
export const A01_FLAGS = {
  idor: 'FLAG{a01_idor_peek_at_others_orders}',
  brokenAccess: 'FLAG{a01_missing_function_level_access_control}',
  massAssignment: 'FLAG{a01_mass_assignment_role_escalation}',
  headerSpoof: 'FLAG{a01_trusting_x_forwarded_for_header}',
} as const;
