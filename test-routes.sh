#!/bin/bash

# Test script for all routes
# Usage: ./test-routes.sh [base_url]
# Default base_url is http://localhost:8080

BASE_URL=${1:-"http://localhost:8080"}

echo "Testing routes against: $BASE_URL"
echo "================================"

# Extract routes dynamically from App.tsx
# Look for <Route path="..." element={...} /> patterns and extract the path values
routes=()

# Read the file line by line and extract routes
while IFS= read -r line; do
  # Look for lines containing Route and path=
  if [[ "$line" == *"<Route"* && "$line" == *"path="* ]]; then
    # Extract the path value using a simpler approach
    # Handle both single and double quotes
    if [[ "$line" =~ path=\"([^\"]+)\" ]]; then
      path="${BASH_REMATCH[1]}"
    elif [[ "$line" =~ path=\'([^\']+)\' ]]; then
      path="${BASH_REMATCH[1]}"
    else
      continue
    fi
    
    # Skip the catch-all route
    if [[ "$path" != "*" ]]; then
      routes+=("$path")
    fi
  fi
done < src/App.tsx

# Ensure we have at least the root route
if [[ ${#routes[@]} -eq 0 ]]; then
  echo "Warning: No routes found in App.tsx, using fallback routes"
  routes=("/")
fi

echo "Found ${#routes[@]} routes to test:"
for route in "${routes[@]}"; do
  echo "  - $route"
done
echo "================================"

# Test each route
failed_routes=()
for route in "${routes[@]}"; do
  echo "Testing $route... "
  status_code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$route")
  if [ "$status_code" -eq 200 ]; then
    echo "✅ $status_code"
  else
    echo "❌ $status_code"
    failed_routes+=("$route")
  fi
done

echo "================================"
if [ ${#failed_routes[@]} -eq 0 ]; then
  echo "🎉 All routes tested successfully!"
  exit 0
else
  echo "❌ Failed routes:"
  for route in "${failed_routes[@]}"; do
    echo "  - $route"
  done
  exit 1
fi
