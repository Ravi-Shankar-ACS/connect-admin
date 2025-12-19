#!/bin/bash

# ============================================
# PARAMETER API TEST SCRIPT
# Tests all parameter API endpoints
# Run after: npm run dev (backend running on port 3001)
# ============================================

set -e  # Exit on error

# Configuration
API_BASE="http://localhost:3001"
LOG_FILE="test-parameter-api.log"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="Admin@123"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1" | tee -a "$LOG_FILE"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Clear log file
> "$LOG_FILE"

log_info "Starting Parameter API Tests"
log_info "Date: $(date)"
log_info "API Base: $API_BASE"

# ============================================
# 1. GET ADMIN TOKEN
# ============================================

log_info "Step 1: Getting admin token..."

LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")

if echo "$LOGIN_RESPONSE" | grep -q "success.*true"; then
    ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    if [ -z "$ACCESS_TOKEN" ]; then
        log_error "Failed to extract access token"
        exit 1
    fi
    log_success "Admin token obtained successfully"
else
    log_error "Login failed. Response: $LOGIN_RESPONSE"
    exit 1
fi

# Set headers for authenticated requests
AUTH_HEADER="Authorization: Bearer $ACCESS_TOKEN"

# ============================================
# 2. TEST PARAMETER CREATION
# ============================================

log_info "Step 2: Testing parameter creation..."

# Create Temperature Parameter
log_info "Creating Temperature parameter..."
CREATE_TEMP_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters" \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{
    "name": "Temperature",
    "key": "temperature",
    "variable_type": "FLOAT",
    "unit": "°C",
    "validation_rules": "Range: -50 to 150",
    "default_value": 20.0,
    "description": "Ambient temperature reading"
  }')

if echo "$CREATE_TEMP_RESPONSE" | grep -q "success.*true"; then
    TEMP_ID=$(echo "$CREATE_TEMP_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
    log_success "Temperature parameter created (ID: $TEMP_ID)"
else
    log_error "Failed to create Temperature parameter: $CREATE_TEMP_RESPONSE"
fi

# Create Voltage Parameter
log_info "Creating Voltage parameter..."
CREATE_VOLTAGE_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters" \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{
    "name": "Voltage",
    "key": "voltage",
    "variable_type": "FLOAT",
    "unit": "V",
    "validation_rules": "Range: 0 to 500",
    "default_value": 220.0,
    "description": "Electrical voltage measurement"
  }')

if echo "$CREATE_VOLTAGE_RESPONSE" | grep -q "success.*true"; then
    VOLTAGE_ID=$(echo "$CREATE_VOLTAGE_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
    log_success "Voltage parameter created (ID: $VOLTAGE_ID)"
else
    log_error "Failed to create Voltage parameter: $CREATE_VOLTAGE_RESPONSE"
fi

# Create Status Parameter (ENUM type)
log_info "Creating Status parameter (ENUM type)..."
CREATE_STATUS_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters" \
  -H "Content-Type: application/json" \
  -H "$AUTH_HEADER" \
  -d '{
    "name": "Device Status",
    "key": "device_status",
    "variable_type": "ENUM",
    "enum_element_type": "STRING",
    "enum_values": ["online", "offline", "error", "maintenance"],
    "description": "Current device operational status"
  }')

if echo "$CREATE_STATUS_RESPONSE" | grep -q "success.*true"; then
    STATUS_ID=$(echo "$CREATE_STATUS_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
    log_success "Status parameter created (ID: $STATUS_ID)"
else
    log_error "Failed to create Status parameter: $CREATE_STATUS_RESPONSE"
fi

# ============================================
# 3. TEST GET ALL PARAMETERS
# ============================================

log_info "Step 3: Testing get all parameters..."

GET_ALL_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters" \
  -H "$AUTH_HEADER")

if echo "$GET_ALL_RESPONSE" | grep -q "success.*true"; then
    PARAM_COUNT=$(echo "$GET_ALL_RESPONSE" | grep -o '"total":[0-9]*' | cut -d':' -f2)
    log_success "Retrieved $PARAM_COUNT parameters"
else
    log_error "Failed to get parameters: $GET_ALL_RESPONSE"
fi

# ============================================
# 4. TEST GET PARAMETER BY ID
# ============================================

if [ ! -z "$TEMP_ID" ]; then
    log_info "Step 4: Testing get parameter by ID..."
    
    GET_BY_ID_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters/$TEMP_ID" \
      -H "$AUTH_HEADER")
    
    if echo "$GET_BY_ID_RESPONSE" | grep -q "success.*true"; then
        PARAM_NAME=$(echo "$GET_BY_ID_RESPONSE" | grep -o '"name":"[^"]*"' | cut -d'"' -f4)
        log_success "Retrieved parameter: $PARAM_NAME"
    else
        log_error "Failed to get parameter by ID: $GET_BY_ID_RESPONSE"
    fi
fi

# ============================================
# 5. TEST UPDATE PARAMETER
# ============================================

if [ ! -z "$VOLTAGE_ID" ]; then
    log_info "Step 5: Testing parameter update..."
    
    UPDATE_RESPONSE=$(curl -s -X PUT "$API_BASE/api/parameters/$VOLTAGE_ID" \
      -H "Content-Type: application/json" \
      -H "$AUTH_HEADER" \
      -d '{
        "validation_rules": "Range: 0 to 1000",
        "description": "Updated: Electrical voltage measurement with extended range"
      }')
    
    if echo "$UPDATE_RESPONSE" | grep -q "success.*true"; then
        log_success "Parameter updated successfully"
    else
        log_error "Failed to update parameter: $UPDATE_RESPONSE"
    fi
fi

# ============================================
# 6. TEST PARAMETER STATISTICS
# ============================================

log_info "Step 6: Testing parameter statistics..."

STATS_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters/stats/all" \
  -H "$AUTH_HEADER")

if echo "$STATS_RESPONSE" | grep -q "success.*true"; then
    log_success "Parameter statistics retrieved successfully"
else
    log_error "Failed to get statistics: $STATS_RESPONSE"
fi

# ============================================
# 7. TEST CHECK DEPENDENCIES
# ============================================

if [ ! -z "$TEMP_ID" ]; then
    log_info "Step 7: Testing dependency check..."
    
    DEPS_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters/$TEMP_ID/dependencies" \
      -H "$AUTH_HEADER")
    
    if echo "$DEPS_RESPONSE" | grep -q "success.*true"; then
        HAS_DEPS=$(echo "$DEPS_RESPONSE" | grep -o '"hasDependencies":\(true\|false\)' | cut -d':' -f2)
        log_success "Dependency check completed. Has dependencies: $HAS_DEPS"
    else
        log_error "Failed to check dependencies: $DEPS_RESPONSE"
    fi
fi

# ============================================
# 8. TEST PARAMETER CLONE
# ============================================

if [ ! -z "$TEMP_ID" ]; then
    log_info "Step 8: Testing parameter clone..."
    
    CLONE_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters/$TEMP_ID/clone" \
      -H "Content-Type: application/json" \
      -H "$AUTH_HEADER" \
      -d '{
        "name": "Temperature Copy",
        "key": "temperature_copy"
      }')
    
    if echo "$CLONE_RESPONSE" | grep -q "success.*true"; then
        CLONE_ID=$(echo "$CLONE_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
        log_success "Parameter cloned successfully (ID: $CLONE_ID)"
    else
        log_error "Failed to clone parameter: $CLONE_RESPONSE"
    fi
fi

# ============================================
# 9. TEST VENDOR LINKING (Requires existing vendor)
# ============================================

log_info "Step 9: Testing vendor linking (requires existing vendor ID)..."

# First, get an existing vendor ID
log_info "Getting existing vendor for linking test..."
VENDORS_RESPONSE=$(curl -s -X GET "$API_BASE/api/vendors?limit=1" \
  -H "$AUTH_HEADER")

if echo "$VENDORS_RESPONSE" | grep -q "success.*true"; then
    VENDOR_ID=$(echo "$VENDORS_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    
    if [ ! -z "$VENDOR_ID" ] && [ ! -z "$TEMP_ID" ]; then
        log_info "Linking parameter to vendor (Vendor ID: $VENDOR_ID)..."
        
        LINK_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters/$TEMP_ID/link-vendor" \
          -H "Content-Type: application/json" \
          -H "$AUTH_HEADER" \
          -d "{
            \"vendor_id\": \"$VENDOR_ID\",
            \"is_required\": true,
            \"display_order\": 1
          }")
        
        if echo "$LINK_RESPONSE" | grep -q "success.*true"; then
            log_success "Parameter linked to vendor successfully"
            
            # Test get linked vendors
            log_info "Testing get linked vendors..."
            LINKED_VENDORS_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters/$TEMP_ID/vendors" \
              -H "$AUTH_HEADER")
            
            if echo "$LINKED_VENDORS_RESPONSE" | grep -q "success.*true"; then
                log_success "Linked vendors retrieved successfully"
            else
                log_error "Failed to get linked vendors: $LINKED_VENDORS_RESPONSE"
            fi
        else
            log_warning "Vendor linking failed (might already be linked): $LINK_RESPONSE"
        fi
    else
        log_warning "No vendor ID found, skipping vendor linking test"
    fi
else
    log_warning "Failed to get vendors, skipping vendor linking test"
fi

# ============================================
# 10. TEST DEACTIVATE/ACTIVATE
# ============================================

if [ ! -z "$CLONE_ID" ]; then
    log_info "Step 10: Testing deactivate/activate..."
    
    # Deactivate
    log_info "Deactivating cloned parameter..."
    DEACTIVATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters/$CLONE_ID/deactivate" \
      -H "$AUTH_HEADER")
    
    if echo "$DEACTIVATE_RESPONSE" | grep -q "success.*true"; then
        log_success "Parameter deactivated successfully"
        
        # Activate
        log_info "Reactivating parameter..."
        ACTIVATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/parameters/$CLONE_ID/activate" \
          -H "$AUTH_HEADER")
        
        if echo "$ACTIVATE_RESPONSE" | grep -q "success.*true"; then
            log_success "Parameter activated successfully"
        else
            log_error "Failed to activate parameter: $ACTIVATE_RESPONSE"
        fi
    else
        log_error "Failed to deactivate parameter: $DEACTIVATE_RESPONSE"
    fi
fi

# ============================================
# 11. TEST SOFT DELETE
# ============================================

if [ ! -z "$CLONE_ID" ]; then
    log_info "Step 11: Testing soft delete..."
    
    DELETE_RESPONSE=$(curl -s -X DELETE "$API_BASE/api/parameters/$CLONE_ID" \
      -H "$AUTH_HEADER")
    
    if echo "$DELETE_RESPONSE" | grep -q "success.*true"; then
        log_success "Parameter soft deleted successfully"
    else
        log_error "Failed to delete parameter: $DELETE_RESPONSE"
    fi
fi

# ============================================
# 12. TEST VALIDATE KEY ENDPOINT
# ============================================

log_info "Step 12: Testing key validation..."

VALIDATE_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters/key/temperature_new/validate" \
  -H "$AUTH_HEADER")

if echo "$VALIDATE_RESPONSE" | grep -q "success.*true"; then
    AVAILABLE=$(echo "$VALIDATE_RESPONSE" | grep -o '"available":\(true\|false\)' | cut -d':' -f2)
    log_success "Key validation completed. Available: $AVAILABLE"
else
    log_error "Failed to validate key: $VALIDATE_RESPONSE"
fi

# ============================================
# 13. TEST WITH QUERY PARAMETERS
# ============================================

log_info "Step 13: Testing with query parameters..."

# Test pagination
log_info "Testing pagination (page=1, limit=2)..."
PAGINATION_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters?page=1&limit=2" \
  -H "$AUTH_HEADER")

if echo "$PAGINATION_RESPONSE" | grep -q "success.*true"; then
    log_success "Pagination test successful"
else
    log_error "Pagination test failed: $PAGINATION_RESPONSE"
fi

# Test search
log_info "Testing search (search=temperature)..."
SEARCH_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters?search=temperature" \
  -H "$AUTH_HEADER")

if echo "$SEARCH_RESPONSE" | grep -q "success.*true"; then
    log_success "Search test successful"
else
    log_error "Search test failed: $SEARCH_RESPONSE"
fi

# ============================================
# FINAL SUMMARY
# ============================================

log_info "============================================"
log_info "PARAMETER API TEST COMPLETE"
log_info "============================================"
log_info "Check $LOG_FILE for detailed logs"
log_info "All tests completed!"

# Count successes and failures
SUCCESS_COUNT=$(grep -c "\[SUCCESS\]" "$LOG_FILE")
ERROR_COUNT=$(grep -c "\[ERROR\]" "$LOG_FILE")
WARNING_COUNT=$(grep -c "\[WARNING\]" "$LOG_FILE")

echo ""
echo "Test Summary:"
echo "✅ Successes: $SUCCESS_COUNT"
echo "⚠️  Warnings: $WARNING_COUNT"
echo "❌ Errors: $ERROR_COUNT"

if [ $ERROR_COUNT -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed. Check $LOG_FILE for details.${NC}"
    exit 1
fi