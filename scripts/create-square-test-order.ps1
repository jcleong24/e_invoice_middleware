# To run
# .\scripts\create-square-test-order.ps1 -AccessToken "YOUR_SANDBOX_ACCESS_TOKEN" -LocationId "LDYYR2DG1S647"


param(
  [string]$AccessToken,
  [string]$LocationId = "LDYYR2DG1S647"
)

if (-not $AccessToken) {
  throw "AccessToken is required. Pass it with -AccessToken."
}

$headers = @{
  "Square-Version" = "2026-01-22"
  "Authorization"  = "Bearer $AccessToken"
  "Content-Type"   = "application/json"
}

$orderBody = @{
  order = @{
    location_id = $LocationId
    line_items = @(
      @{
        name = "Minyak Tanah"
        quantity = "1"
        base_price_money = @{
          amount = 1000
          currency = "USD"
        }
      },
      @{
        name = "Turpentine"
        quantity = "1"
        base_price_money = @{
          amount = 1200
          currency = "USD"
        }
      }
    )
  }
  idempotency_key = [guid]::NewGuid().ToString()
} | ConvertTo-Json -Depth 10

$response = Invoke-RestMethod `
  -Uri "https://connect.squareupsandbox.com/v2/orders" `
  -Method Post `
  -Headers $headers `
  -Body $orderBody

$response | ConvertTo-Json -Depth 10



