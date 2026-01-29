#!/bin/bash

# =============================================================================
# Backend API Test Script - Projects, Spaces, Rooms
# For GitBash on Windows (no jq dependency)
# Idempotent: Can be run multiple times without conflicts
# =============================================================================

# Configuration
API_URL="http://localhost:3001"
TEST_EMAIL="admin@example.com"
TEST_PASSWORD="Admin@123"

# Generate random suffix for unique names (YYYYMMDD-HHMMSS-RANDOM)
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
RANDOM_SUFFIX="${TIMESTAMP}-${RANDOM}"

# Test data with unique names
PROJECT_NAME="Test Project Alpha ${RANDOM_SUFFIX}"
PROJECT_LOCATION="Building A"
PROJECT_DESCRIPTION="Automated test project created at ${TIMESTAMP}"

SPACE_NAME="First Floor Office ${RANDOM_SUFFIX}"
SPACE_DESCRIPTION="Automated test space"
SPACE_FLOOR="1"

ROOM_NAME="Conference Room A ${RANDOM_SUFFIX}"
ROOM_DESCRIPTION="Automated test conference room"
ROOM_TYPE="meeting"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
PASS=0
FAIL=0

# Trap to ensure cleanup on script exit (even if interrupted)
cleanup_on_exit() {
    local exit_code=$?
    if [ $exit_code -ne 0 ]; then
        echo ""
        print_warning "Script interrupted or failed - attempting cleanup..."
        
        if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
            curl -s -X DELETE \
                -H "Authorization: Bearer $TOKEN" \
                "$API_URL/api/rooms/$ROOM_ID" > /dev/null 2>&1
            print_info "Cleaned up room: $ROOM_ID"
        fi
        
        if [ -n "$SPACE_ID" ] && [ "$SPACE_ID" != "null" ]; then
            curl -s -X DELETE \
                -H "Authorization: Bearer $TOKEN" \
                "$API_URL/api/spaces/$SPACE_ID" > /dev/null 2>&1
            print_info "Cleaned up space: $SPACE_ID"
        fi
        
        if [ -n "$PROJECT_ID" ] && [ "$PROJECT_ID" != "null" ]; then
            curl -s -X DELETE \
                -H "Authorization: Bearer $TOKEN" \
                "$API_URL/api/projects/$PROJECT_ID" > /dev/null 2>&1
            print_info "Cleaned up project: $PROJECT_ID"
        fi
    fi
}

trap cleanup_on_exit EXIT INT TERM

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
    ((PASS++))
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
    ((FAIL++))
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_section() {
    echo ""
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
    echo ""
}

# Function to make API calls and check response
test_api() {
    local method=$1
    local endpoint=$2
    local data=$3
    local expected_code=$4
    local description=$5
    
    print_info "Testing: $description"
    
    if [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            "$API_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X $method \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$API_URL$endpoint")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -eq "$expected_code" ]; then
        print_success "$description - Status: $http_code"
        # Show truncated response body
        if [ -n "$body" ]; then
            echo "$body" | head -c 200
            echo "..."
        fi
    else
        print_error "$description - Expected: $expected_code, Got: $http_code"
        # Show full error response
        echo "$body" | head -c 500
        echo ""
    fi
    
    echo ""
}

# =============================================================================
# START TESTING
# =============================================================================

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║     Backend API Comprehensive Test Suite                     ║"
echo "║     Projects → Spaces → Rooms                                 ║"
echo "║     Idempotent Test Run                                       ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
print_info "Test Run ID: $RANDOM_SUFFIX"
echo ""

# =============================================================================
# 1. HEALTH CHECK
# =============================================================================

print_section "1. HEALTH CHECK"

health_response=$(curl -s "$API_URL/health")
echo "Health Status: $health_response"

if echo "$health_response" | grep -q "OK"; then
    print_success "Health check passed"
else
    print_error "Health check failed"
    exit 1
fi

# =============================================================================
# 2. AUTHENTICATION
# =============================================================================

print_section "2. AUTHENTICATION"

print_info "Logging in as admin..."
login_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}" \
    "$API_URL/api/auth/login")

echo "$login_response" | head -c 300
echo ""

# Extract token from nested response structure: data.tokens.accessToken
TOKEN=$(echo "$login_response" | grep -o '"accessToken":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
    print_error "Failed to get authentication token"
    echo "Full response: $login_response"
    exit 1
else
    print_success "Authentication successful"
    print_info "Token: ${TOKEN:0:50}..."
fi

# =============================================================================
# 3. PROJECT TESTS
# =============================================================================

print_section "3. PROJECT MANAGEMENT"

# 3.1 Create Project
print_info "Creating test project with unique name..."
create_project_response=$(curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
        \"name\": \"$PROJECT_NAME\",
        \"description\": \"$PROJECT_DESCRIPTION\",
        \"location\": \"$PROJECT_LOCATION\",
        \"status\": \"active\",
        \"tags\": [\"test\", \"automated\", \"$RANDOM_SUFFIX\"]
    }" \
    "$API_URL/api/projects")

echo "$create_project_response" | head -c 300
echo ""

# Extract ID from data.id structure
PROJECT_ID=$(echo "$create_project_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$PROJECT_ID" ] || [ "$PROJECT_ID" = "null" ]; then
    print_error "Failed to create project"
    echo "Full response: $create_project_response"
    # Check if it's a duplicate name error (shouldn't happen with random suffix)
    if echo "$create_project_response" | grep -q "already exists"; then
        print_warning "Duplicate name detected despite random suffix - this is unexpected"
    fi
else
    print_success "Project created successfully"
    print_info "Project ID: $PROJECT_ID"
    print_info "Project Name: $PROJECT_NAME"
fi

# 3.2 Get All Projects
test_api "GET" "/api/projects" "" 200 "Get all projects"

# 3.3 Get Project by ID
test_api "GET" "/api/projects/$PROJECT_ID" "" 200 "Get project by ID"

# 3.4 Update Project
test_api "PUT" "/api/projects/$PROJECT_ID" \
    '{"description":"Updated description","location":"Building B"}' \
    200 "Update project"

# 3.5 Get Project Statistics
test_api "GET" "/api/projects/stats/all" "" 200 "Get project statistics"

# 3.6 Get Project Dependencies
test_api "GET" "/api/projects/$PROJECT_ID/dependencies" "" 200 "Check project dependencies"

# =============================================================================
# 4. SPACE TESTS
# =============================================================================

print_section "4. SPACE MANAGEMENT"

# Check if project was created successfully
if [ -z "$PROJECT_ID" ] || [ "$PROJECT_ID" = "null" ]; then
    print_error "Skipping space tests - Project creation failed"
else
    # 4.1 Create Space
    print_info "Creating test space with unique name..."
    create_space_response=$(curl -s -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"name\": \"$SPACE_NAME\",
            \"project_id\": \"$PROJECT_ID\",
            \"description\": \"$SPACE_DESCRIPTION\",
            \"floor_level\": \"$SPACE_FLOOR\",
            \"area_sqm\": 500,
            \"status\": \"active\",
            \"tags\": [\"test\", \"automated\", \"$RANDOM_SUFFIX\"]
        }" \
        "$API_URL/api/spaces")

    echo "$create_space_response" | head -c 300
    echo ""

    SPACE_ID=$(echo "$create_space_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

    if [ -z "$SPACE_ID" ] || [ "$SPACE_ID" = "null" ]; then
        print_error "Failed to create space"
        echo "Full response: $create_space_response"
    else
        print_success "Space created successfully"
        print_info "Space ID: $SPACE_ID"
        print_info "Space Name: $SPACE_NAME"
    fi

    # 4.2 Get All Spaces
    test_api "GET" "/api/spaces" "" 200 "Get all spaces"

    # 4.3 Get Space by ID
    if [ -n "$SPACE_ID" ] && [ "$SPACE_ID" != "null" ]; then
        test_api "GET" "/api/spaces/$SPACE_ID" "" 200 "Get space by ID"
    fi

    # 4.4 Get Spaces by Project
    test_api "GET" "/api/spaces/by-project/$PROJECT_ID" "" 200 "Get spaces by project"

    # 4.5 Update Space
    if [ -n "$SPACE_ID" ] && [ "$SPACE_ID" != "null" ]; then
        test_api "PUT" "/api/spaces/$SPACE_ID" \
            '{"description":"Updated space description","area_sqm":550}' \
            200 "Update space"
    fi

    # 4.6 Get Space Statistics
    test_api "GET" "/api/spaces/stats/all" "" 200 "Get space statistics"

    # 4.7 Get Space Dependencies
    if [ -n "$SPACE_ID" ] && [ "$SPACE_ID" != "null" ]; then
        test_api "GET" "/api/spaces/$SPACE_ID/dependencies" "" 200 "Check space dependencies"
    fi

    # 4.8 Get Project Spaces
    test_api "GET" "/api/projects/$PROJECT_ID/spaces" "" 200 "Get project spaces"
fi

# =============================================================================
# 5. ROOM TESTS
# =============================================================================

print_section "5. ROOM MANAGEMENT"

# Check if space was created successfully
if [ -z "$SPACE_ID" ] || [ "$SPACE_ID" = "null" ]; then
    print_error "Skipping room tests - Space creation failed"
else
    # 5.1 Create Room
    print_info "Creating test room with unique name..."
    create_room_response=$(curl -s -X POST \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "{
            \"name\": \"$ROOM_NAME\",
            \"space_id\": \"$SPACE_ID\",
            \"room_type\": \"$ROOM_TYPE\",
            \"description\": \"$ROOM_DESCRIPTION\",
            \"capacity\": 20,
            \"area_sqm\": 50,
            \"status\": \"active\",
            \"tags\": [\"test\", \"automated\", \"$RANDOM_SUFFIX\"]
        }" \
        "$API_URL/api/rooms")

    echo "$create_room_response" | head -c 300
    echo ""

    ROOM_ID=$(echo "$create_room_response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

    if [ -z "$ROOM_ID" ] || [ "$ROOM_ID" = "null" ]; then
        print_error "Failed to create room"
        echo "Full response: $create_room_response"
    else
        print_success "Room created successfully"
        print_info "Room ID: $ROOM_ID"
        print_info "Room Name: $ROOM_NAME"
    fi

    # 5.2 Get All Rooms
    test_api "GET" "/api/rooms" "" 200 "Get all rooms"

    # 5.3 Get Room by ID
    if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
        test_api "GET" "/api/rooms/$ROOM_ID" "" 200 "Get room by ID"
    fi

    # 5.4 Get Rooms by Space
    test_api "GET" "/api/rooms/by-space/$SPACE_ID" "" 200 "Get rooms by space"

    # 5.5 Update Room
    if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
        test_api "PUT" "/api/rooms/$ROOM_ID" \
            '{"description":"Updated conference room","capacity":25}' \
            200 "Update room"
    fi

    # 5.6 Get Room Hierarchy
    if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
        test_api "GET" "/api/rooms/$ROOM_ID/hierarchy" "" 200 "Get room hierarchy"
    fi

    # 5.7 Get Room Statistics
    test_api "GET" "/api/rooms/stats/all" "" 200 "Get room statistics"

    # 5.8 Get Room Dependencies
    if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
        test_api "GET" "/api/rooms/$ROOM_ID/dependencies" "" 200 "Check room dependencies"
    fi

    # 5.9 Get Space Rooms
    test_api "GET" "/api/spaces/$SPACE_ID/rooms" "" 200 "Get space rooms"

    # 5.10 Get Project Hierarchy
    if [ -n "$PROJECT_ID" ] && [ "$PROJECT_ID" != "null" ]; then
        test_api "GET" "/api/projects/$PROJECT_ID/hierarchy" "" 200 "Get project hierarchy"
    fi
fi

# =============================================================================
# 6. STATUS MANAGEMENT TESTS
# =============================================================================

print_section "6. STATUS MANAGEMENT"

# 6.1 Deactivate Room
test_api "POST" "/api/rooms/$ROOM_ID/deactivate" "" 200 "Deactivate room"

# 6.2 Activate Room
test_api "POST" "/api/rooms/$ROOM_ID/activate" "" 200 "Activate room"

# 6.3 Deactivate Space
test_api "POST" "/api/spaces/$SPACE_ID/deactivate" "" 200 "Deactivate space"

# 6.4 Activate Space
test_api "POST" "/api/spaces/$SPACE_ID/activate" "" 200 "Activate space"

# 6.5 Deactivate Project
test_api "POST" "/api/projects/$PROJECT_ID/deactivate" "" 200 "Deactivate project"

# 6.6 Activate Project
test_api "POST" "/api/projects/$PROJECT_ID/activate" "" 200 "Activate project"

# =============================================================================
# 7. FILTERING & SEARCH TESTS
# =============================================================================

print_section "7. FILTERING & SEARCH"

# 7.1 Filter Projects by Status
test_api "GET" "/api/projects?status=active" "" 200 "Filter projects by status"

# 7.2 Search Projects
test_api "GET" "/api/projects?search=Test" "" 200 "Search projects"

# 7.3 Filter Spaces by Status
test_api "GET" "/api/spaces?status=active" "" 200 "Filter spaces by status"

# 7.4 Search Spaces (use dynamic search term)
if [ -n "$SPACE_FLOOR" ]; then
    test_api "GET" "/api/spaces?search=Floor" "" 200 "Search spaces"
fi

# 7.5 Filter Rooms by Type
if [ -n "$ROOM_TYPE" ]; then
    test_api "GET" "/api/rooms?room_type=$ROOM_TYPE" "" 200 "Filter rooms by type"
fi

# 7.6 Search Rooms
test_api "GET" "/api/rooms?search=Conference" "" 200 "Search rooms"

# 7.15 Combined Filters
test_api "GET" "/api/projects?status=active&search=Test&sortBy=created_at&sortOrder=desc" "" 200 "Combined filters: status + search + sort"

# =============================================================================
# 8. DEPENDENCY VALIDATION
# =============================================================================

print_section "8. DEPENDENCY VALIDATION"

# 8.1 Try to delete project with spaces (should fail)
print_info "Attempting to delete project with spaces (should fail)..."
test_api "DELETE" "/api/projects/$PROJECT_ID" "" 409 "Delete project with dependencies"

# 8.2 Try to delete space with rooms (should fail)
print_info "Attempting to delete space with rooms (should fail)..."
test_api "DELETE" "/api/spaces/$SPACE_ID" "" 409 "Delete space with dependencies"

# =============================================================================
# 9. CLEANUP - DELETE IN CORRECT ORDER
# =============================================================================

print_section "9. CLEANUP (Delete in correct order)"

# 9.1 Delete Room first (no dependencies)
test_api "DELETE" "/api/rooms/$ROOM_ID" "" 200 "Delete room"

# 9.2 Verify room deleted
test_api "GET" "/api/rooms/$ROOM_ID" "" 404 "Verify room deleted"

# 9.3 Now delete Space (no rooms left)
test_api "DELETE" "/api/spaces/$SPACE_ID" "" 200 "Delete space"

# 9.4 Verify space deleted
test_api "GET" "/api/spaces/$SPACE_ID" "" 404 "Verify space deleted"

# 9.5 Finally delete Project (no spaces left)
test_api "DELETE" "/api/projects/$PROJECT_ID" "" 200 "Delete project"

# 9.6 Verify project deleted
test_api "GET" "/api/projects/$PROJECT_ID" "" 404 "Verify project deleted"

# =============================================================================
# 10. ERROR HANDLING TESTS
# =============================================================================

print_section "10. ERROR HANDLING"

# 10.1 Invalid project ID
test_api "GET" "/api/projects/invalid-uuid" "" 500 "Invalid project ID format"

# 10.2 Non-existent project
test_api "GET" "/api/projects/00000000-0000-0000-0000-000000000000" "" 404 "Non-existent project"

# 10.3 Create project without auth
print_info "Testing authentication requirement..."
response=$(curl -s -w "\n%{http_code}" -X POST \
    -H "Content-Type: application/json" \
    -d '{"name":"Test"}' \
    "$API_URL/api/projects")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
if [ "$http_code" -eq 401 ] || echo "$body" | grep -q "No token provided\|Unauthorized"; then
    print_success "Authentication properly enforced - Status: 401"
    ((PASS++))
else
    print_error "Authentication not enforced - Got: $http_code"
    ((FAIL++))
fi

# 10.4 Invalid JSON
test_api "POST" "/api/projects" \
    '{invalid json}' \
    400 "Invalid JSON handling"

# =============================================================================
# FINAL SUMMARY
# =============================================================================

print_section "TEST SUMMARY"

TOTAL=$((PASS + FAIL))
if [ $TOTAL -eq 0 ]; then
    PASS_RATE=0
else
    PASS_RATE=$((PASS * 100 / TOTAL))
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    TEST RESULTS                               ║"
echo "╠═══════════════════════════════════════════════════════════════╣"
printf "║  Test Run ID: %-47s ║\n" "$RANDOM_SUFFIX"
echo "╠═══════════════════════════════════════════════════════════════╣"
printf "║  Total Tests: %-47d ║\n" $TOTAL
printf "║  Passed:      %-47d ║\n" $PASS
printf "║  Failed:      %-47d ║\n" $FAIL
printf "║  Pass Rate:   %-46s%% ║\n" $PASS_RATE
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Show created entity IDs for debugging
if [ -n "$PROJECT_ID" ] && [ "$PROJECT_ID" != "null" ]; then
    print_info "Created Project ID: $PROJECT_ID (Name: $PROJECT_NAME)"
fi
if [ -n "$SPACE_ID" ] && [ "$SPACE_ID" != "null" ]; then
    print_info "Created Space ID: $SPACE_ID (Name: $SPACE_NAME)"
fi
if [ -n "$ROOM_ID" ] && [ "$ROOM_ID" != "null" ]; then
    print_info "Created Room ID: $ROOM_ID (Name: $ROOM_NAME)"
fi
echo ""

if [ $FAIL -eq 0 ]; then
    print_success "ALL TESTS PASSED! 🎉"
    echo ""
    print_info "This script is idempotent and can be run multiple times"
    print_info "Each run creates unique entities with timestamp: $RANDOM_SUFFIX"
    echo ""
    exit 0
else
    print_error "SOME TESTS FAILED"
    echo ""
    print_info "Review failed tests above and check backend logs"
    print_info "Script can be re-run safely - new unique entities will be created"
    echo ""
    exit 1
fi