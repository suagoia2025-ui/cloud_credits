# AWS billing sync — IAM policy (least privilege)

Use a dedicated IAM user with **read-only Cost Explorer** access. Do not use root credentials.

## Required permissions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "CostExplorerReadOnly",
      "Effect": "Allow",
      "Action": [
        "ce:GetCostAndUsage",
        "ce:GetDimensionValues"
      ],
      "Resource": "*"
    }
  ]
}
```

## Railway / backend env

```env
BILLING_ENCRYPTION_KEY=<Fernet key — generate with: python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())">
```

## Sync behavior

- On demand via dashboard **Sync billing** on the AWS provider card
- Updates `consumed` on the workspace AWS credit account from **last 30 days** UnblendedCost
- Requires an existing AWS credit account on the dashboard

## Troubleshooting

| Error | Cause |
|-------|--------|
| `Billing encryption not configured` | Missing `BILLING_ENCRYPTION_KEY` on API |
| `AWS credit account required` | Create AWS credit account before sync |
| `Invalid AWS credentials` | Check IAM key and Cost Explorer permissions |
| `IAM user lacks Cost Explorer permissions` | Attach policy with `ce:GetCostAndUsage` (see above) |
| `AWS Cost Explorer timed out` | API container cannot reach AWS quickly — retry; check Docker network |

**Nota:** **Conectar AWS** solo guarda las keys; **Sync billing** es la primera llamada real a AWS Cost Explorer (puede tardar hasta ~1 min).
