#!/bin/bash
# Save as test-vendors.sh

echo "🔧 Vendor API Test Script (No jq required)"
echo "=========================================="

# 1. Login as admin
echo ""
echo "1. Logging in as admin..."
login_response=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}')

# Extract token using grep/sed (no jq)
TOKEN=$(echo $login_response | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  echo "Response: $login_response"
  exit 1
fi

echo "✅ Login successful"
echo "Token: ${TOKEN:0:50}..."

# 2. Test GET all vendors
echo ""
echo "2. Testing GET /api/vendors..."
response=$(curl -s -X GET http://localhost:3001/api/vendors \
  -H "Authorization: Bearer $TOKEN")
if echo "$response" | grep -q '"success":true'; then
  echo "✅ Success"
else
  echo "❌ Failed"
  echo "Response: $response"
fi

# 3. Create vendor
echo ""
echo "3. Testing POST /api/vendors..."
create_response=$(curl -s -X POST http://localhost:3001/api/vendors \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"API Test Vendor 2","industry":"retail","description":"Test vendor created via script"}')

if echo "$create_response" | grep -q '"success":true'; then
  echo "✅ Vendor created successfully"
  # Extract vendor ID
  VENDOR_ID=$(echo $create_response | grep -o '"id":"[^"]*' | cut -d'"' -f4)
  echo "Vendor ID: $VENDOR_ID"
else
  echo "❌ Failed to create vendor"
  echo "Response: $create_response"
  exit 1
fi

# 4. Test all vendor endpoints
echo ""
echo "4. Testing all endpoints for vendor $VENDOR_ID..."

test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  
  echo -n "  $method $endpoint: "
  
  if [ -n "$data" ]; then
    response=$(curl -s -X $method "http://localhost:3001$endpoint" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d "$data")
  else
    response=$(curl -s -X $method "http://localhost:3001$endpoint" \
      -H "Authorization: Bearer $TOKEN")
  fi
  
  if echo "$response" | grep -q '"success":true'; then
    echo "✅"
  elif echo "$response" | grep -q '"error":"NOT_FOUND"'; then
    echo "⚠️  Not found (expected for some)"
  elif echo "$response" | grep -q '"error":"DEPENDENCY_ERROR"'; then
    echo "⚠️  Has dependencies (expected)"
  else
    echo "❌"
    echo "   Response: $response"
  fi
}

# Test each endpoint
test_endpoint "GET" "/api/vendors/$VENDOR_ID"
test_endpoint "PUT" "/api/vendors/$VENDOR_ID" '{"description":"Updated via script"}'
test_endpoint "GET" "/api/vendors/$VENDOR_ID/dependencies"
test_endpoint "POST" "/api/vendors/$VENDOR_ID/auth-config" '{"auth_type":"none","is_enabled":true}'
test_endpoint "GET" "/api/vendors/$VENDOR_ID/auth-config"
test_endpoint "POST" "/api/vendors/$VENDOR_ID/deactivate"
test_endpoint "POST" "/api/vendors/$VENDOR_ID/activate"
test_endpoint "GET" "/api/vendors/stats/all"

# Try soft delete
echo -n "  DELETE /api/vendors/$VENDOR_ID (soft): "
delete_response=$(curl -s -X DELETE "http://localhost:3001/api/vendors/$VENDOR_ID" \
  -H "Authorization: Bearer $TOKEN")
if echo "$delete_response" | grep -q '"success":true'; then
  echo "✅"
else
  echo "⚠️  (might have dependencies)"
fi

# Try permanent delete (should fail if dependencies exist)
echo -n "  DELETE /api/vendors/$VENDOR_ID?permanent=true: "
perm_response=$(curl -s -X DELETE "http://localhost:3001/api/vendors/$VENDOR_ID?permanent=true" \
  -H "Authorization: Bearer $TOKEN")
if echo "$perm_response" | grep -q '"success":true'; then
  echo "✅"
else
  echo "⚠️  (expected to fail with dependencies)"
fi

# 5. Final test - list vendors again to confirm
echo ""
echo "5. Final check - list vendors again..."
final_response=$(curl -s -X GET http://localhost:3001/api/vendors \
  -H "Authorization: Bearer $TOKEN")
if echo "$final_response" | grep -q '"success":true'; then
  vendor_count=$(echo "$final_response" | grep -o '"name"' | wc -l)
  echo "✅ Success - Found $vendor_count vendors"
else
  echo "❌ Failed to list vendors"
fi

echo ""
echo "🎉 All vendor API tests completed!"
echo ""
echo "📋 Summary of 11 APIs tested:"
echo "   1. GET    /api/vendors              - List vendors"
echo "   2. POST   /api/vendors              - Create vendor"
echo "   3. GET    /api/vendors/{id}         - Get vendor"
echo "   4. PUT    /api/vendors/{id}         - Update vendor"
echo "   5. GET    /api/vendors/{id}/dependencies - Check dependencies"
echo "   6. POST   /api/vendors/{id}/auth-config  - Save auth config"
echo "   7. GET    /api/vendors/{id}/auth-config  - Get auth config"
echo "   8. POST   /api/vendors/{id}/deactivate   - Deactivate vendor"
echo "   9. POST   /api/vendors/{id}/activate     - Activate vendor"
echo "   10. GET   /api/vendors/stats/all    - Get stats"
echo "   11. DELETE /api/vendors/{id}        - Delete vendor"