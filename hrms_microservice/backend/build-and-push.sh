#!/bin/bash
set -e

# Your Docker Hub username
USERNAME="utkarshjain45"

# List of services: "folder_path:image_name"
SERVICES=(
  "hrmsServiceDiscovery:hrms-service-discovery"
  "HRMSDatabase:hrms-database"
  "hrmsPayroll:hrms-payroll"
  "hrmsApiGateway:hrms-api-gateway"
  "../frontend:hrms-frontend"
)

for ENTRY in "${SERVICES[@]}"; do
  DIR="${ENTRY%%:*}"
  IMAGE="${ENTRY##*:}"

  echo "-----------------------------------------------"
  echo "Building and pushing Docker image for: $IMAGE"
  echo "-----------------------------------------------"

  if [ ! -d "$DIR" ]; then
    echo "Directory $DIR not found! Skipping..."
    continue
  fi

  (
    cd "$DIR"
    docker buildx build \
      --platform linux/amd64 \
      -t "$USERNAME/$IMAGE:latest" \
      --push .
  )
done

echo "-----------------------------------------------"
echo "✅ All services built and pushed successfully!"
echo "-----------------------------------------------"
