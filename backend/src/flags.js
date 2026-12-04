// Single source of truth for every challenge flag. Kept as one flat object so
// it's trivial to grep / audit / change. The A10 SSRF flag is the only one
// that also needs to live in another container (internal-service); it's kept
// in sync via the FLAG_A10_SSRF env var (see docker-compose.yml).

const FLAGS = {
  'a01-idor': 'FLAG{a01_idor_peek_at_others_orders}',
  'a01-broken-access': 'FLAG{a01_missing_function_level_access_control}',
  'a01-mass-assignment': 'FLAG{a01_mass_assignment_role_escalation}',
  'a01-header-spoof-admin': 'FLAG{a01_trusting_x_forwarded_for_header}',

  'a02-crypto-md5': 'FLAG{a02_md5_no_salt_is_not_hashing}',
  'a02-jwt-weak-secret': 'FLAG{a02_jwt_secret_bruteforced_forged_admin}',
  'a02-base64-token': 'FLAG{a02_base64_is_not_encryption}',
  'a02-cipher-bitflip': 'FLAG{a02_static_iv_ctr_bitflip_forged_admin}',

  'a03-sqli-login': 'FLAG{a03_sqli_auth_bypass_classic}',
  'a03-cmd-injection': 'FLAG{a03_command_injection_via_ping}',
  'a03-sqli-union': 'FLAG{a03_union_based_sqli_data_exfiltration}',
  'a03-sqli-blind': 'FLAG{a03_blind_boolean_sqli_char_by_char}',

  'a04-forgot-password-otp': 'FLAG{a04_otp_bruteforce_no_rate_limit}',
  'a04-negative-quantity': 'FLAG{a04_negative_quantity_business_logic}',
  'a04-price-tampering': 'FLAG{a04_client_controlled_price_tampering}',
  'a04-workflow-bypass': 'FLAG{a04_broken_order_workflow_state_machine}',

  'a05-exposed-env': 'FLAG{a05_dotenv_exposed_via_static_files}',
  'a05-debug-stacktrace': 'FLAG{a05_verbose_stacktrace_leaks_secrets}',
  'a05-cors-misconfig': 'FLAG{a05_reflected_origin_cors_with_credentials}',

  'a06-prototype-pollution': 'FLAG{a06_vulnerable_lodash_prototype_pollution}',
  'a06-cve-identification': 'FLAG{a06_identified_known_cve_in_dependency}',
  'a06-lodash-template-rce': 'FLAG{a06_lodash_template_injection_rce}',

  'a07-brute-force-login': 'FLAG{a07_no_lockout_bruteforce_success}',
  'a07-session-fixation': 'FLAG{a07_session_fixation_hijacked_victim}',
  'a07-predictable-reset-token': 'FLAG{a07_predictable_password_reset_token}',

  'a08-insecure-deserialization': 'FLAG{a08_node_serialize_rce_pwned}',
  'a08-unsigned-blob': 'FLAG{a08_integrity_not_verified_tampered_blob}',
  'a08-client-hmac-key': 'FLAG{a08_client_chosen_hmac_key_forged_sig}',

  'a09-logging-monitoring': 'FLAG{a09_detected_bruteforce_via_logs}',
  'a09-log-injection': 'FLAG{a09_crlf_log_injection_forged_entry}',
  'a09-incident-triage': 'FLAG{a09_correlated_logs_found_the_breach}',

  'a10-ssrf-fetch-image': process.env.FLAG_A10_SSRF || 'FLAG{a10_ssrf_reached_internal_service}',
  'a10-ssrf-localhost': 'FLAG{a10_ssrf_to_localhost_internal_endpoint}',
  'a10-ssrf-filter-bypass': 'FLAG{a10_denylist_bypass_via_ip_obfuscation}',
};

module.exports = { FLAGS };
