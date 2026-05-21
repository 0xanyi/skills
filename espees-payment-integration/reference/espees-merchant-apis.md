## Espees Merchant Web APIs Documentation

## Product Setup
POST:  https://api.espees.org/v2/payment/product
HEADERS
Content-Type:application/json
x-api-key: <api key here>

BODY
{
  "product_sku": "Your product sku/id",
  "narration": "description of the product",
  "price": 0.1,
  "merchant_wallet": "your merchant wallet address",
  "success_url": "success_url",
  "fail_url": "fail_url",
	"user_data": {
    "param1": "value1",
    "param2": "value2"
  }
}


x-api-key: This API requires an API key

product_sku: This is a unique code consisting of letters and numbers that identify each product of service (String). required

narration: This is description of the product/ service. This could also just be the product name (String). required

price:  The amount in Espees (Float). required

merchant_wallet: The wallet address of the merchant account. A merchant account can be created at https://merchant.espees.org  (String). required

success_url: The callback url for a successful transaction (String). required

fail_url: The callback url for a failed transaction (String). required

user_data: List of other parameters you want to pass. (JSON) optional
		



OutPut:

{
  "statusCode": 200,
  "payment_ref": "61a28ca663b0f2e92297f110c99176c9",
  "message": "Successfully Done"
}
payment_ref: Required to proceed with payment for the good/ service



## Make Payment
GET: https://payment.espees.org/pay/<payment_ref>
payment_ref: Required to proceed with payment for the good/ service

Output: Payment web page



## Confirm Payment


POST: https://api.espees.org/v2/payment/confirm/
HEADERS
Content-Type:application/json
x-api-key: <api key here>

BODY
{
	"payment_ref":"your_payment_ref_here"
}


Output:

{
	"customer_username": "your customer user name"
  "product_sku": "Your product sku/id",
  "narration": "description of the product",
  "price": 0.1,
  "transaction_status": "APPROVED"
	"status_details": "Successfully Done",
	"transaction_date":"18-01-2023 5:50:23"
	"user_data": 
		[
			"param1": "value1",
			"param2": "value2",
		]
}
transaction_status could be APPROVED, DECLINE, PENDING or NOT  FOUND

APPROVED : Means payment was successful

DECLINE: Means payment failed

PENDING: Means payment is still being processed

NOT FOUND: Means NO attempt on payment



status_details: This tells what happened in the transaction, particularly useful for failed transactions.


## The Following are test accounts for development, you can use them for your testing

Test Merchant Account
merchanttest01
merchant_code: ESPMER01
kc_password: merchant@1234
wallet_address: 0x49e99dd6ec7b413867513052053161c3682d5506
PIN: 1234

Test User Account
usertest01
kc password: user@1234
wallet_address: 0xd15c259d11dfe0bb39383fd3270d74f6d124a13b
PIN: 1234


