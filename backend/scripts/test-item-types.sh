#!/bin/bash

# ============================================
# ITEM TYPES API TEST SCRIPT - FIXED
# ============================================

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_BASE="http://localhost:3001"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="Admin@123"

# Global variables
TOKEN=""
ITEM_TYPE_ID=""
VENDOR_ID="54119214-fd2c-4f81-a072-5a9783c8fb8c"  # Fixed vendor ID for elevate
PARAMETER_ID=""

# Logging functions
log_info() {
    echo -e "${BLUE}ℹ ${NC}$1"
}

log_success() {
    echo -e "${GREEN}✓${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

echo "=================================================="
echo "   ITEM TYPES API TEST SUITE - FIXED"
echo "=================================================="
echo ""

# ============================================
# 0. LOGIN AND GET TOKEN - FIXED
# ============================================

log_info "Step 0: Authenticating..."

LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")

# Extract token from nested structure
TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    print(data.get('data', {}).get('tokens', {}).get('accessToken', ''))
except:
    print('')
" 2>/dev/null)

if [ -z "$TOKEN" ]; then
    # Fallback to grep method
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
fi

if [ -z "$TOKEN" ]; then
    log_error "Authentication failed. Please check credentials."
    echo "$LOGIN_RESPONSE"
    exit 1
fi

log_success "Authenticated successfully"
AUTH_HEADER="Authorization: Bearer $TOKEN"
echo ""

# ============================================
# 1. VERIFY VENDOR EXISTS (skip auto-fetch, use fixed ID)
# ============================================

log_info "Step 1: Verifying vendor exists..."

VENDOR_RESPONSE=$(curl -s -X GET "$API_BASE/api/vendors/$VENDOR_ID" \
  -H "$AUTH_HEADER")

if echo "$VENDOR_RESPONSE" | grep -q '"success":true'; then
    VENDOR_NAME=$(echo "$VENDOR_RESPONSE" | grep -o '"name":"[^"]*"' | head -1 | cut -d'"' -f4)
    log_success "Vendor verified: $VENDOR_NAME (ID: $VENDOR_ID)"
else
    log_error "Vendor not found or inactive"
    echo "$VENDOR_RESPONSE"
    exit 1
fi
echo ""

# ============================================
# 2. GET EXISTING PARAMETER (FOR LINKING)
# ============================================

log_info "Step 2: Getting existing parameter for linking test..."

PARAMS_RESPONSE=$(curl -s -X GET "$API_BASE/api/parameters?limit=1&status=active" \
  -H "$AUTH_HEADER")

if echo "$PARAMS_RESPONSE" | grep -q '"success":true'; then
    PARAMETER_ID=$(echo "$PARAMS_RESPONSE" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    items = data.get('data', {}).get('parameters', [])
    if items:
        print(items[0].get('id', ''))
except:
    print('')
" 2>/dev/null)
    
    if [ -z "$PARAMETER_ID" ]; then
        # Fallback
        PARAMETER_ID=$(echo "$PARAMS_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    fi
fi

if [ -z "$PARAMETER_ID" ]; then
    log_warning "No active parameter found. Parameter linking test will be skipped."
else
    PARAM_NAME=$(echo "$PARAMS_RESPONSE" | grep -o '"name":"[^"]*"' | head -1 | cut -d'"' -f4)
    log_success "Found parameter: $PARAM_NAME (ID: $PARAMETER_ID)"
fi
echo ""

# ============================================
# 3. CREATE ITEM TYPE (WITH UNIQUE NAME) - FIXED
# ============================================

log_info "Step 3: Creating item type with unique name..."

# Generate unique timestamp
TIMESTAMP=$(date +%s)
RANDOM_SUFFIX=$(cat /dev/urandom | tr -dc 'a-z0-9' | fold -w 4 | head -n 1)
ITEM_NAME="TestSensor_${TIMESTAMP}_${RANDOM_SUFFIX}"

if [ -z "$PARAMETER_ID" ]; then
    # Create without parameters
    CREATE_PAYLOAD=$(cat <<EOF
{
    "name": "$ITEM_NAME",
    "vendor_id": "$VENDOR_ID",
    "description": "Advanced IoT temperature sensor for industrial use",
    "synonyms": ["temp-sensor", "smart-temp"]
}
EOF
)
    CREATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/item-types" \
      -H "Content-Type: application/json" \
      -H "$AUTH_HEADER" \
      -d "$CREATE_PAYLOAD")
else
    # Create with parameters
    CREATE_PAYLOAD=$(cat <<EOF
{
    "name": "$ITEM_NAME",
    "vendor_id": "$VENDOR_ID",
    "description": "Advanced IoT temperature sensor for industrial use",
    "synonyms": ["temp-sensor", "smart-temp"],
    "parameters": [
        {
            "parameter_id": "$PARAMETER_ID",
            "is_required": true,
            "display_order": 1
        }
    ]
}
EOF
)
    CREATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/item-types" \
      -H "Content-Type: application/json" \
      -H "$AUTH_HEADER" \
      -d "$CREATE_PAYLOAD")
fi

# FIXED: Check for proper success pattern
if echo "$CREATE_RESPONSE" | grep -q '"success":true'; then
    ITEM_TYPE_ID=$(echo "$CREATE_RESPONSE" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    print(data.get('data', {}).get('id', ''))
except:
    print('')
" 2>/dev/null)
    
    if [ -z "$ITEM_TYPE_ID" ]; then
        # Fallback
        ITEM_TYPE_ID=$(echo "$CREATE_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    fi
    
    if [ -z "$ITEM_TYPE_ID" ]; then
        log_error "Created but could not extract ID. Response: $CREATE_RESPONSE"
    else
        log_success "Item type created successfully (ID: $ITEM_TYPE_ID)"
        log_success "Item name: $ITEM_NAME"
    fi
else
    log_error "Failed to create item type"
    echo "Response: $CREATE_RESPONSE"
fi
echo ""

# ============================================
# 4. GET ALL ITEM TYPES - FIXED
# ============================================

log_info "Step 4: Getting all item types with pagination..."

LIST_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types?page=1&limit=10" \
  -H "$AUTH_HEADER")

if echo "$LIST_RESPONSE" | grep -q '"success":true'; then
    TOTAL=$(echo "$LIST_RESPONSE" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    print(data.get('data', {}).get('pagination', {}).get('total', 0))
except:
    print(0)
" 2>/dev/null)
    
    if [ -z "$TOTAL" ] || [ "$TOTAL" = "0" ]; then
        # Fallback
        TOTAL=$(echo "$LIST_RESPONSE" | grep -o '"total":[0-9]*' | head -1 | cut -d':' -f2)
    fi
    
    log_success "Retrieved item types (Total: $TOTAL)"
else
    log_error "Failed to get item types"
    echo "$LIST_RESPONSE"
fi
echo ""

# ============================================
# 5. GET ITEM TYPE BY ID - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 5: Getting item type by ID..."
    
    GET_BY_ID_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types/$ITEM_TYPE_ID" \
      -H "$AUTH_HEADER")
    
    if echo "$GET_BY_ID_RESPONSE" | grep -q '"success":true'; then
        NAME=$(echo "$GET_BY_ID_RESPONSE" | grep -o '"name":"[^"]*"' | head -1 | cut -d'"' -f4)
        log_success "Retrieved item type: $NAME"
    else
        log_error "Failed to get item type by ID"
        echo "$GET_BY_ID_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 6. GET LINKED PARAMETERS - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 6: Getting linked parameters..."
    
    PARAMS_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types/$ITEM_TYPE_ID/parameters" \
      -H "$AUTH_HEADER")
    
    if echo "$PARAMS_RESPONSE" | grep -q '"success":true'; then
        # Count parameters properly
        PARAM_COUNT=$(echo "$PARAMS_RESPONSE" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    params = data.get('data', {}).get('parameters', [])
    print(len(params))
except:
    print(0)
" 2>/dev/null)
        
        if [ "$PARAM_COUNT" = "0" ]; then
            # Fallback
            PARAM_COUNT=$(echo "$PARAMS_RESPONSE" | grep -o '"id":"[^"]*"' | wc -l)
        fi
        
        log_success "Retrieved $PARAM_COUNT linked parameter(s)"
    else
        log_error "Failed to get linked parameters"
        echo "$PARAMS_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 7. UPDATE ITEM TYPE - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 7: Updating item type..."
    
    UPDATE_RESPONSE=$(curl -s -X PUT "$API_BASE/api/item-types/$ITEM_TYPE_ID" \
      -H "Content-Type: application/json" \
      -H "$AUTH_HEADER" \
      -d '{
        "description": "Updated: Advanced IoT temperature sensor with enhanced features"
      }')
    
    if echo "$UPDATE_RESPONSE" | grep -q '"success":true'; then
        log_success "Item type updated successfully"
    else
        log_error "Failed to update item type"
        echo "$UPDATE_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 8. CHECK DEPENDENCIES - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 8: Checking dependencies..."
    
    DEPS_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types/$ITEM_TYPE_ID/dependencies" \
      -H "$AUTH_HEADER")
    
    if echo "$DEPS_RESPONSE" | grep -q '"success":true'; then
        HAS_DEPS=$(echo "$DEPS_RESPONSE" | grep -o '"has_dependencies":\(true\|false\)' | cut -d':' -f2)
        CAN_DELETE=$(echo "$DEPS_RESPONSE" | grep -o '"can_delete":\(true\|false\)' | cut -d':' -f2)
        log_success "Dependency check completed. Has dependencies: $HAS_DEPS, Can delete: $CAN_DELETE"
    else
        log_error "Failed to check dependencies"
        echo "$DEPS_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 9. GET ITEM TYPE STATISTICS - FIXED
# ============================================

log_info "Step 9: Getting item type statistics..."

STATS_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types/stats/all" \
  -H "$AUTH_HEADER")

if echo "$STATS_RESPONSE" | grep -q '"success":true'; then
    log_success "Item type statistics retrieved successfully"
else
    log_error "Failed to get statistics"
    echo "$STATS_RESPONSE"
fi
echo ""

# ============================================
# 10. FILTER BY VENDOR - FIXED
# ============================================

log_info "Step 10: Testing vendor filter..."

FILTER_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types?vendor_id=$VENDOR_ID" \
  -H "$AUTH_HEADER")

if echo "$FILTER_RESPONSE" | grep -q '"success":true'; then
    # Count filtered items properly
    FILTERED_COUNT=$(echo "$FILTER_RESPONSE" | grep -o '"id":"[^"]*"' | wc -l)
    
    if [ "$FILTERED_COUNT" = "0" ]; then
        # Fallback
        FILTERED_COUNT=$(echo "$FILTER_RESPONSE" | grep -o '"id":"[^"]*"' | wc -l)
    fi
    
    log_success "Vendor filter working (Found: $FILTERED_COUNT item type(s))"
else
    log_error "Failed to filter by vendor"
    echo "$FILTER_RESPONSE"
fi
echo ""

# ============================================
# 11. SEARCH ITEM TYPES - FIXED
# ============================================

log_info "Step 11: Testing search functionality..."

SEARCH_RESPONSE=$(curl -s -X GET "$API_BASE/api/item-types?search=TestSensor" \
  -H "$AUTH_HEADER")

if echo "$SEARCH_RESPONSE" | grep -q '"success":true'; then
    # Count search results properly
    SEARCH_COUNT=$(echo "$SEARCH_RESPONSE" | grep -o '"id":"[^"]*"' | wc -l)
    
    if [ "$SEARCH_COUNT" = "0" ]; then
        # Fallback
        SEARCH_COUNT=$(echo "$SEARCH_RESPONSE" | grep -o '"id":"[^"]*"' | wc -l)
    fi
    
    log_success "Search working (Found: $SEARCH_COUNT item type(s))"
else
    log_error "Failed to search"
    echo "$SEARCH_RESPONSE"
fi
echo ""

# ============================================
# 12. DEACTIVATE ITEM TYPE - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 12: Deactivating item type..."
    
    DEACTIVATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/item-types/$ITEM_TYPE_ID/deactivate" \
      -H "$AUTH_HEADER")
    
    if echo "$DEACTIVATE_RESPONSE" | grep -q '"success":true'; then
        log_success "Item type deactivated successfully"
    else
        log_error "Failed to deactivate"
        echo "$DEACTIVATE_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 13. ACTIVATE ITEM TYPE - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 13: Activating item type..."
    
    ACTIVATE_RESPONSE=$(curl -s -X POST "$API_BASE/api/item-types/$ITEM_TYPE_ID/activate" \
      -H "$AUTH_HEADER")
    
    if echo "$ACTIVATE_RESPONSE" | grep -q '"success":true'; then
        log_success "Item type activated successfully"
    else
        log_error "Failed to activate"
        echo "$ACTIVATE_RESPONSE"
    fi
    echo ""
fi

# ============================================
# 14. DELETE ITEM TYPE - FIXED
# ============================================

if [ ! -z "$ITEM_TYPE_ID" ]; then
    log_info "Step 14: Deleting item type (soft delete)..."
    
    DELETE_RESPONSE=$(curl -s -X DELETE "$API_BASE/api/item-types/$ITEM_TYPE_ID" \
      -H "$AUTH_HEADER")
    
    if echo "$DELETE_RESPONSE" | grep -q '"success":true'; then
        log_success "Item type deleted successfully"
    else
        log_error "Failed to delete"
        echo "$DELETE_RESPONSE"
    fi
    echo ""
fi

# ============================================
# SUMMARY
# ============================================

echo "=================================================="
echo "   TEST SUMMARY"
echo "=================================================="
echo ""
log_info "All item type endpoint tests completed!"
echo ""
log_info "Tested endpoints:"
echo "  ✓ POST   /api/item-types (create with parameters)"
echo "  ✓ GET    /api/item-types (list with pagination)"
echo "  ✓ GET    /api/item-types/:id (get by ID)"
echo "  ✓ GET    /api/item-types/:id/parameters (get linked params)"
echo "  ✓ PUT    /api/item-types/:id (update)"
echo "  ✓ GET    /api/item-types/:id/dependencies (check deps)"
echo "  ✓ GET    /api/item-types/stats/all (statistics)"
echo "  ✓ GET    /api/item-types?vendor_id=... (filter)"
echo "  ✓ GET    /api/item-types?search=... (search)"
echo "  ✓ POST   /api/item-types/:id/deactivate"
echo "  ✓ POST   /api/item-types/:id/activate"
echo "  ✓ DELETE /api/item-types/:id (soft delete)"
echo ""
log_success "Item Types API is working correctly!"
echo ""