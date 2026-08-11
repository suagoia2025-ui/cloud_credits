"""AWS Cost Explorer adapter for billing sync."""

from datetime import date, timedelta

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError, ConnectTimeoutError, ReadTimeoutError

AWS_CE_CONNECT_TIMEOUT_SEC = 10
AWS_CE_READ_TIMEOUT_SEC = 45
AWS_CE_CONFIG = Config(
    connect_timeout=AWS_CE_CONNECT_TIMEOUT_SEC,
    read_timeout=AWS_CE_READ_TIMEOUT_SEC,
    retries={"max_attempts": 2, "mode": "standard"},
)


class AwsBillingError(Exception):
    def __init__(self, message: str, *, status_code: int = 502) -> None:
        super().__init__(message)
        self.status_code = status_code


def fetch_aws_spend_last_30_days(access_key_id: str, secret_access_key: str) -> tuple[float, date, date]:
    end = date.today()
    start = end - timedelta(days=30)
    try:
        client = boto3.client(
            "ce",
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
            region_name="us-east-1",
            config=AWS_CE_CONFIG,
        )
        response = client.get_cost_and_usage(
            TimePeriod={"Start": start.isoformat(), "End": end.isoformat()},
            Granularity="MONTHLY",
            Metrics=["UnblendedCost"],
        )
    except (ConnectTimeoutError, ReadTimeoutError) as exc:
        raise AwsBillingError(
            "AWS Cost Explorer timed out — check network from API to AWS and try again",
            status_code=504,
        ) from exc
    except ClientError as exc:
        code = exc.response.get("Error", {}).get("Code", "")
        if code in {"UnrecognizedClientException", "InvalidClientTokenId", "SignatureDoesNotMatch"}:
            raise AwsBillingError("Invalid AWS credentials", status_code=403) from exc
        if code == "AccessDeniedException":
            raise AwsBillingError(
                "IAM user lacks Cost Explorer permissions (ce:GetCostAndUsage)",
                status_code=403,
            ) from exc
        raise AwsBillingError("AWS Cost Explorer request failed") from exc
    except BotoCoreError as exc:
        raise AwsBillingError("AWS Cost Explorer request failed") from exc

    total = 0.0
    for bucket in response.get("ResultsByTime", []):
        total += float(bucket["Total"]["UnblendedCost"]["Amount"])
    return total, start, end
