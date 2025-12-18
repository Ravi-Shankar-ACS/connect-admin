#!/bin/bash

# Vendor API Test Script
# Usage: ./scripts/test-vendor-api.sh

BASE_URL="http://localhost:3001"
TOKEN="" # Will be populated after login

echo "🔧 Vendor API Test Suite"
echo "========================"

# Function to make API calls
api_call() {
  local method=$1
  local endpoint=$2
  local data=$3
  
  if [ -z "$data" ]; then
    response=$(curl -s -X $method \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      "$BASE_URL$endpoint")
  else
    response=$(curl -s -X $method \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      -d "$data" \
      "$BASE_URL$endpoint")
  fi
  
  echo $response
}

# 1. Login as admin
echo "1. Logging in as admin..."
login_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}' \
  "$BASE_URL/api/auth/login")

TOKEN=$(echo $login_response | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  exit 1
fi

echo "✅ Login successful. Token acquired."

# 2. Test GET all vendors
echo ""
echo "2. Testing GET /api/vendors..."
response=$(api_call "GET" "/api/vendors")
echo "Response: $response"

# 3. Test create vendor
echo ""
echo "3. Testing POST /api/vendors..."
create_data='{
  "name": "Test Vendor API",
  "industry": "manufacturing",
  "description": "Test vendor created via API",
  "code": "TEST001"
}'
response=$(api_call "POST" "/api/vendors" "$create_data")
echo "Response: $response"

# Extract vendor ID from response
VENDOR_ID=$(echo $response | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -n "$VENDOR_ID" ]; then
  # 4. Test GET vendor by ID
  echo ""
  echo "4. Testing GET /api/vendors/$VENDOR_ID..."
  response=$(api_call "GET" "/api/vendors/$VENDOR_ID")
  echo "Response: $response"
  
  # 5. Test update vendor
  echo ""
  echo "5. Testing PUT /api/vendors/$VENDOR_ID..."
  update_data='{
    "description": "Updated description via API test"
  }'
  response=$(api_call "PUT" "/api/vendors/$VENDOR_ID" "$update_data")
  echo "Response: $response"
  
  # 6. Test vendor stats
  echo ""
  echo "6. Testing GET /api/vendors/stats/all..."
  response=$(api_call "GET" "/api/vendors/stats/all")
  echo "Response: $response"
  
  # 7. Test vendor dependencies
  echo ""
  echo "7. Testing GET /api/vendors/$VENDOR_ID/dependencies..."
  response=$(api_call "GET" "/api/vendors/$VENDOR_ID/dependencies")
  echo "Response: $response"
  
  # 8. Test deactivate vendor
  echo ""
  echo "8. Testing POST /api/vendors/$VENDOR_ID/deactivate..."
  response=$(api_call "POST" "/api/vendors/$VENDOR_ID/deactivate")
  echo "Response: $response"
  
  # 9. Test activate vendor
  echo ""
  echo "9. Testing POST /api/vendors/$VENDOR_ID/activate..."
  response=$(api_call "POST" "/api/vendors/$VENDOR_ID/activate")
  echo "Response: $response"
  
  # 10. Test soft delete
  echo ""
  echo "10. Testing DELETE /api/vendors/$VENDOR_ID..."
  response=$(api_call "DELETE" "/api/vendors/$VENDOR_ID")
  echo "Response: $response"
else
  echo "❌ Failed to create vendor, skipping other tests"
fi

# 11. Test with different query parameters
echo ""
echo "11. Testing GET /api/vendors with query params..."
response=$(api_call "GET" "/api/vendors?page=1&limit=5&status=active&industry=manufacturing")
echo "Response length:" $(echo $response | jq '.data.vendors | length' 2>/dev/null || echo "N/A")

echo ""
echo "📊 Test suite completed!"