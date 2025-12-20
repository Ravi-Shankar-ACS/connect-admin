#!/bin/bash

# ============================================
# Communication Policies API Test Script
# Windows-compatible (No jq required)
# ============================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
API_BASE_URL="http://localhost:3001"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="Admin@123"
TOKEN=""
POLICY_ID=""
HTTP_POLICY_ID=""
WS_POLICY_ID=""
TCP_POLICY_ID=""

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# ============================================
# HELPER FUNCTIONS
# ============================================

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_test_header() {
    echo -e "\n${CYAN}>>> TEST $1${NC}"
    echo -e "${CYAN}>>> $2${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
    ((TESTS_PASSED++))
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
    ((TESTS_FAILED++))
}

print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

print_response() {
    echo -e "${CYAN}Response:${NC}"
    echo "$1" | sed 's/^/  /'
}

extract_json_value() {
    local json="$1"
    local key="$2"
    echo "$json" | grep -o "\"$key\"[[:space:]]*:[[:space:]]*\"[^\"]*\"" | grep -o ':"[^"]*"' | sed 's/[":]*//g'
}

extract_json_number() {
    local json="$1"
    local key="$2"
    echo "$json" | grep -o "\"$key\"[[:space:]]*:[[:space:]]*[0-9]*" | grep -o ':[0-9]*' | sed 's/://g'
}

check_response_success() {
    local response="$1"
    if echo "$response" | grep -q '"success"[[:space:]]*:[[:space:]]*true'; then
        return 0
    else
        return 1
    fi
}

# ============================================
# TEST FUNCTIONS
# ============================================

test_health_check() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Health Check"
    
    response=$(curl -s "${API_BASE_URL}/health")
    
    if echo "$response" | grep -q "communicationPolicies"; then
        print_success "Health check passed - Communication Policies module active"
        print_response "$response"
    else
        print_error "Health check failed - Communication Policies module not found"
        print_response "$response"
    fi
}

test_login() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Admin Login"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/auth/login" \
        -H "Content-Type: application/json" \
        -d "{
            \"email\": \"${ADMIN_EMAIL}\",
            \"password\": \"${ADMIN_PASSWORD}\"
        }")
    
    TOKEN=$(extract_json_value "$response" "accessToken")
    
    if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
        print_success "Login successful"
        print_info "Token: ${TOKEN:0:50}..."
    else
        print_error "Login failed"
        print_response "$response"
        exit 1
    fi
}

test_create_mqtt_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Create MQTT Policy (Topic-Centric)"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "MQTT over TLS Production",
            "description": "Secure MQTT communication with TLS encryption for production devices",
            "icon": "radio",
            "group_name": "mqtt_secure_prod_v1",
            "protocol": "MQTT",
            "auth_mode": "Certificates",
            "firmware_controlled": false,
            "centric_type": "TOPIC",
            "topic": "devices/{device_id}/telemetry",
            "message_structure": "{\"temperature\": 0, \"humidity\": 0, \"pressure\": 0, \"timestamp\": \"\"}",
            "need_confirmation": true,
            "confirmation_structure": "{\"status\": \"ok\", \"received_at\": \"\"}",
            "connection_constraints": {
                "timeout": 30,
                "keepAlive": 60,
                "retryLimit": 3,
                "retryDelay": 5
            },
            "status": "Active"
        }')
    
    POLICY_ID=$(extract_json_value "$response" "id")
    
    if check_response_success "$response" && [ -n "$POLICY_ID" ]; then
        print_success "MQTT Policy created successfully"
        print_info "Policy ID: $POLICY_ID"
        print_response "$response"
    else
        print_error "Failed to create MQTT policy"
        print_response "$response"
    fi
}

test_create_http_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Create HTTP Policy (Payload-Centric)"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "HTTP Push API v2",
            "description": "Standard HTTP POST for data ingestion with multiple endpoints",
            "icon": "wifi",
            "group_name": "http_push_v2",
            "protocol": "HTTP",
            "auth_mode": "Token",
            "firmware_controlled": true,
            "centric_type": "PAYLOAD",
            "payload_topics": ["api/v1/data", "api/v1/events", "api/v1/telemetry"],
            "payload_message_structure": "{\"data\": [], \"timestamp\": \"\", \"device_id\": \"\", \"batch_id\": \"\"}",
            "payload_confirmation_structure": "{\"received\": true, \"processed\": false, \"batch_id\": \"\"}",
            "connection_constraints": {
                "timeout": 45,
                "keepAlive": 90,
                "retryLimit": 5,
                "retryDelay": 10
            },
            "status": "Draft"
        }')
    
    HTTP_POLICY_ID=$(extract_json_value "$response" "id")
    
    if check_response_success "$response" && [ -n "$HTTP_POLICY_ID" ]; then
        print_success "HTTP Policy created successfully"
        print_info "Policy ID: $HTTP_POLICY_ID"
        print_response "$response"
    else
        print_error "Failed to create HTTP policy"
        print_response "$response"
    fi
}

test_create_websocket_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Create WebSocket Policy"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "WebSocket Stream Real-time",
            "description": "Real-time bidirectional communication for streaming data",
            "icon": "cpu",
            "group_name": "websocket_stream_v1",
            "protocol": "WebSocket",
            "auth_mode": "OAuth2",
            "firmware_controlled": false,
            "centric_type": "TOPIC",
            "topic": "ws/{device_id}/stream",
            "message_structure": "{\"event\": \"\", \"payload\": {}, \"timestamp\": \"\", \"sequence\": 0}",
            "need_confirmation": false,
            "status": "Draft"
        }')
    
    WS_POLICY_ID=$(extract_json_value "$response" "id")
    
    if check_response_success "$response" && [ -n "$WS_POLICY_ID" ]; then
        print_success "WebSocket Policy created successfully"
        print_info "Policy ID: $WS_POLICY_ID"
        print_response "$response"
    else
        print_error "Failed to create WebSocket policy"
        print_response "$response"
    fi
}

test_create_tcp_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Create TCP Policy"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "TCP Socket Custom Protocol",
            "description": "Custom TCP socket communication for legacy devices",
            "icon": "cpu",
            "group_name": "tcp_custom_v1",
            "protocol": "TCP",
            "auth_mode": "API_Key",
            "firmware_controlled": true,
            "centric_type": "PAYLOAD",
            "payload_topics": ["tcp/data", "tcp/control"],
            "payload_message_structure": "{\"data\": \"\", \"command\": \"\"}",
            "payload_confirmation_structure": "{\"ack\": true, \"error\": null}",
            "connection_constraints": {
                "timeout": 60,
                "keepAlive": 120,
                "retryLimit": 10,
                "retryDelay": 3
            },
            "status": "Draft"
        }')
    
    TCP_POLICY_ID=$(extract_json_value "$response" "id")
    
    if check_response_success "$response" && [ -n "$TCP_POLICY_ID" ]; then
        print_success "TCP Policy created successfully"
        print_info "Policy ID: $TCP_POLICY_ID"
        print_response "$response"
    else
        print_error "Failed to create TCP policy"
        print_response "$response"
    fi
}

test_get_all_policies() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get All Policies (No Filters)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies" \
        -H "Authorization: Bearer ${TOKEN}")
    
    total=$(extract_json_number "$response" "total")
    
    if check_response_success "$response" && [ -n "$total" ]; then
        print_success "Retrieved $total policies"
        print_response "$response"
    else
        print_error "Failed to get policies"
        print_response "$response"
    fi
}

test_get_policies_by_status() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Policies (Filter by Status: Active)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?status=Active&limit=10" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        total=$(extract_json_number "$response" "total")
        print_success "Found $total Active policies"
        print_response "$response"
    else
        print_error "Failed to get policies by status"
        print_response "$response"
    fi
}

test_get_policies_by_protocol() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Policies (Filter by Protocol: MQTT)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?protocol=MQTT" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        total=$(extract_json_number "$response" "total")
        print_success "Found $total MQTT policies"
        print_response "$response"
    else
        print_error "Failed to get policies by protocol"
        print_response "$response"
    fi
}

test_get_policies_by_centric_type() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Policies (Filter by Centric Type: TOPIC)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?centric_type=TOPIC" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        total=$(extract_json_number "$response" "total")
        print_success "Found $total TOPIC-centric policies"
        print_response "$response"
    else
        print_error "Failed to get policies by centric type"
        print_response "$response"
    fi
}

test_search_policies() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Search Policies (Query: mqtt)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?search=mqtt&sortBy=name&sortOrder=asc" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        total=$(extract_json_number "$response" "total")
        print_success "Found $total policies matching 'mqtt'"
        print_response "$response"
    else
        print_error "Failed to search policies"
        print_response "$response"
    fi
}

test_pagination() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Test Pagination (Page 1, Limit 2)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?page=1&limit=2" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        page=$(extract_json_number "$response" "page")
        limit=$(extract_json_number "$response" "limit")
        print_success "Pagination working - Page: $page, Limit: $limit"
        print_response "$response"
    else
        print_error "Pagination failed"
        print_response "$response"
    fi
}

test_get_policy_by_id() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Policy by ID"
    
    if [ -z "$POLICY_ID" ]; then
        print_error "No policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies/${POLICY_ID}" \
        -H "Authorization: Bearer ${TOKEN}")
    
    name=$(extract_json_value "$response" "name")
    
    if check_response_success "$response" && [ -n "$name" ]; then
        print_success "Retrieved policy: $name"
        print_response "$response"
    else
        print_error "Failed to get policy by ID"
        print_response "$response"
    fi
}

test_update_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Update Policy"
    
    if [ -z "$POLICY_ID" ]; then
        print_error "No policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s -X PUT "${API_BASE_URL}/api/comm-policies/${POLICY_ID}" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "description": "Updated description - Modified during comprehensive testing",
            "message_structure": "{\"temperature\": 0, \"humidity\": 0, \"pressure\": 0, \"altitude\": 0, \"battery\": 0}",
            "connection_constraints": {
                "timeout": 60,
                "keepAlive": 120,
                "retryLimit": 5,
                "retryDelay": 15
            }
        }')
    
    if check_response_success "$response"; then
        print_success "Policy updated successfully"
        print_response "$response"
    else
        print_error "Failed to update policy"
        print_response "$response"
    fi
}

test_activate_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Activate Policy"
    
    if [ -z "$HTTP_POLICY_ID" ]; then
        print_error "No HTTP policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies/${HTTP_POLICY_ID}/activate" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Policy activated successfully"
        print_response "$response"
    else
        print_error "Failed to activate policy"
        print_response "$response"
    fi
}

test_deactivate_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Deactivate Policy"
    
    if [ -z "$HTTP_POLICY_ID" ]; then
        print_error "No HTTP policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies/${HTTP_POLICY_ID}/deactivate" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Policy deactivated successfully"
        print_response "$response"
    else
        print_error "Failed to deactivate policy"
        print_response "$response"
    fi
}

test_deprecate_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Deprecate Policy"
    
    if [ -z "$WS_POLICY_ID" ]; then
        print_error "No WebSocket policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies/${WS_POLICY_ID}/deprecate" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Policy deprecated successfully"
        print_response "$response"
    else
        print_error "Failed to deprecate policy"
        print_response "$response"
    fi
}

test_get_statistics() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Statistics"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies/stats/all" \
        -H "Authorization: Bearer ${TOKEN}")
    
    total=$(extract_json_number "$response" "total")
    
    if check_response_success "$response" && [ -n "$total" ]; then
        print_success "Statistics retrieved - Total policies: $total"
        print_response "$response"
    else
        print_error "Failed to get statistics"
        print_response "$response"
    fi
}

test_check_dependencies() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Check Dependencies"
    
    if [ -z "$POLICY_ID" ]; then
        print_error "No policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies/${POLICY_ID}/dependencies" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Dependencies checked successfully"
        print_response "$response"
    else
        print_error "Failed to check dependencies"
        print_response "$response"
    fi
}

test_get_linked_item_types() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Get Linked Item Types"
    
    if [ -z "$POLICY_ID" ]; then
        print_error "No policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies/${POLICY_ID}/item-types" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Linked item types retrieved"
        print_response "$response"
    else
        print_error "Failed to get linked item types"
        print_response "$response"
    fi
}

test_delete_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Delete Policy (Soft Delete)"
    
    if [ -z "$TCP_POLICY_ID" ]; then
        print_error "No TCP policy ID available - skipping test"
        return
    fi
    
    response=$(curl -s -X DELETE "${API_BASE_URL}/api/comm-policies/${TCP_POLICY_ID}" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Policy deleted successfully"
        print_response "$response"
    else
        print_error "Failed to delete policy"
        print_response "$response"
    fi
}

test_validation_missing_fields() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Missing Required Fields"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "Incomplete Policy"
        }')
    
    if echo "$response" | grep -q "VALIDATION_ERROR"; then
        print_success "Validation error caught correctly"
        print_response "$response"
    else
        print_error "Validation should have failed"
        print_response "$response"
    fi
}

test_validation_invalid_protocol() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Invalid Protocol"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "Invalid Protocol Policy",
            "group_name": "invalid_protocol_test",
            "protocol": "INVALID_PROTOCOL",
            "auth_mode": "Token",
            "centric_type": "TOPIC",
            "topic": "test",
            "message_structure": "{}"
        }')
    
    if echo "$response" | grep -q "Invalid protocol"; then
        print_success "Invalid protocol caught correctly"
        print_response "$response"
    else
        print_error "Invalid protocol should have been caught"
        print_response "$response"
    fi
}

test_validation_duplicate_name() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Duplicate Policy Name"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "MQTT over TLS Production",
            "group_name": "duplicate_name_test_unique",
            "protocol": "MQTT",
            "auth_mode": "Certificates",
            "centric_type": "TOPIC",
            "topic": "test",
            "message_structure": "{}"
        }')
    
    if echo "$response" | grep -q "already exists"; then
        print_success "Duplicate name caught correctly"
        print_response "$response"
    else
        print_error "Duplicate name should have been caught"
        print_response "$response"
    fi
}

test_validation_invalid_json() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Invalid JSON Structure"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "Invalid JSON Policy",
            "group_name": "invalid_json_test",
            "protocol": "MQTT",
            "auth_mode": "Token",
            "centric_type": "TOPIC",
            "topic": "test",
            "message_structure": "this is not valid json"
        }')
    
    if echo "$response" | grep -q "VALIDATION_ERROR\|Invalid.*JSON\|must be valid JSON"; then
        print_success "Invalid JSON structure caught correctly"
        print_response "$response"
    else
        print_error "Invalid JSON should have been caught"
        print_response "$response"
    fi
}

test_validation_topic_centric_missing_fields() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Topic-Centric Missing Required Fields"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "Topic Missing Fields",
            "group_name": "topic_missing_fields_test",
            "protocol": "MQTT",
            "auth_mode": "Token",
            "centric_type": "TOPIC"
        }')
    
    if echo "$response" | grep -q "VALIDATION_ERROR\|required"; then
        print_success "Missing topic-centric fields caught correctly"
        print_response "$response"
    else
        print_error "Should require topic and message_structure"
        print_response "$response"
    fi
}

test_validation_payload_centric_missing_fields() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Validation: Payload-Centric Missing Required Fields"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer ${TOKEN}" \
        -d '{
            "name": "Payload Missing Fields",
            "group_name": "payload_missing_fields_test",
            "protocol": "HTTP",
            "auth_mode": "Token",
            "centric_type": "PAYLOAD"
        }')
    
    if echo "$response" | grep -q "VALIDATION_ERROR\|required"; then
        print_success "Missing payload-centric fields caught correctly"
        print_response "$response"
    else
        print_error "Should require payload_topics and payload_message_structure"
        print_response "$response"
    fi
}

test_unauthorized_access() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Security: Unauthorized Access (No Token)"
    
    response=$(curl -s -X POST "${API_BASE_URL}/api/comm-policies" \
        -H "Content-Type: application/json" \
        -d '{
            "name": "Unauthorized Policy",
            "group_name": "unauthorized_test",
            "protocol": "MQTT",
            "auth_mode": "Token",
            "centric_type": "TOPIC",
            "topic": "test",
            "message_structure": "{}"
        }')
    
    if echo "$response" | grep -q "No token provided\|Unauthorized\|401"; then
        print_success "Unauthorized access blocked correctly"
        print_response "$response"
    else
        print_error "Should require authentication"
        print_response "$response"
    fi
}

test_not_found_policy() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Error Handling: Policy Not Found"
    
    fake_id="00000000-0000-0000-0000-000000000000"
    response=$(curl -s "${API_BASE_URL}/api/comm-policies/${fake_id}" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if echo "$response" | grep -q "NOT_FOUND\|not found"; then
        print_success "Not found error handled correctly"
        print_response "$response"
    else
        print_error "Should return NOT_FOUND error"
        print_response "$response"
    fi
}

test_sorting() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Sorting: By Name (Ascending)"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?sortBy=name&sortOrder=asc" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        print_success "Sorting by name (asc) works"
        print_response "$response"
    else
        print_error "Sorting failed"
        print_response "$response"
    fi
}

test_combined_filters() {
    ((TESTS_RUN++))
    print_test_header "$TESTS_RUN" "Combined Filters: Status + Protocol + Search"
    
    response=$(curl -s "${API_BASE_URL}/api/comm-policies?status=Active&protocol=MQTT&search=prod&sortBy=created_at&sortOrder=desc" \
        -H "Authorization: Bearer ${TOKEN}")
    
    if check_response_success "$response"; then
        total=$(extract_json_number "$response" "total")
        print_success "Combined filters work - Found $total policies"
        print_response "$response"
    else
        print_error "Combined filters failed"
        print_response "$response"
    fi
}

# ============================================
# SUMMARY FUNCTIONS
# ============================================

print_summary() {
    print_header "TEST SUITE SUMMARY"
    
    echo -e "${CYAN}Tests Run:${NC}     $TESTS_RUN"
    echo -e "${GREEN}Tests Passed:${NC}  $TESTS_PASSED"
    echo -e "${RED}Tests Failed:${NC}  $TESTS_FAILED"
    
    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "\n${GREEN}========================================${NC}"
        echo -e "${GREEN}🎉 ALL TESTS PASSED! 🎉${NC}"
        echo -e "${GREEN}========================================${NC}\n"
    else
        echo -e "\n${RED}========================================${NC}"
        echo -e "${RED}⚠️  SOME TESTS FAILED ⚠️${NC}"
        echo -e "${RED}========================================${NC}\n"
    fi
}

# ============================================
# MAIN EXECUTION
# ============================================

main() {
    print_header "COMMUNICATION POLICIES API TEST SUITE"
    print_info "Testing against: $API_BASE_URL"
    print_info "Start time: $(date)"
    echo ""
    
    # Basic Tests
    test_health_check
    test_login
    
    # Create Operations
    test_create_mqtt_policy
    test_create_http_policy
    test_create_websocket_policy
    test_create_tcp_policy
    
    # Read Operations
    test_get_all_policies
    test_get_policies_by_status
    test_get_policies_by_protocol
    test_get_policies_by_centric_type
    test_search_policies
    test_pagination
    test_get_policy_by_id
    test_sorting
    test_combined_filters
    
    # Update Operations
    test_update_policy
    test_activate_policy
    test_deactivate_policy
    test_deprecate_policy
    
    # Statistics & Dependencies
    test_get_statistics
    test_check_dependencies
    test_get_linked_item_types
    
    # Delete Operations
    test_delete_policy
    
    # Validation Tests
    test_validation_missing_fields
    test_validation_invalid_protocol
    test_validation_duplicate_name
    test_validation_invalid_json
    test_validation_topic_centric_missing_fields
    test_validation_payload_centric_missing_fields
    
    # Security Tests
    test_unauthorized_access
    
    # Error Handling Tests
    test_not_found_policy
    
    # Print Summary
    print_summary
    
    print_info "End time: $(date)"
}

# Run the test suite
main