from unittest.mock import MagicMock, patch

import pytest
from botocore.exceptions import ClientError

from app.infrastructure.billing.aws_cost_explorer import AwsBillingError, fetch_aws_spend_last_30_days


@patch("app.infrastructure.billing.aws_cost_explorer.boto3.client")
def test_fetch_aws_spend_sums_unblended_cost(mock_client_factory: MagicMock) -> None:
    mock_client = MagicMock()
    mock_client_factory.return_value = mock_client
    mock_client.get_cost_and_usage.return_value = {
        "ResultsByTime": [
            {"Total": {"UnblendedCost": {"Amount": "12.50", "Unit": "USD"}}},
            {"Total": {"UnblendedCost": {"Amount": "7.25", "Unit": "USD"}}},
        ]
    }

    total, start, end = fetch_aws_spend_last_30_days("AKIA_TEST", "secret")

    assert total == 19.75
    assert start < end
    mock_client.get_cost_and_usage.assert_called_once()


@patch("app.infrastructure.billing.aws_cost_explorer.boto3.client")
def test_invalid_aws_credentials_use_403(mock_client_factory: MagicMock) -> None:
    mock_client = MagicMock()
    mock_client_factory.return_value = mock_client
    mock_client.get_cost_and_usage.side_effect = ClientError(
        {"Error": {"Code": "InvalidClientTokenId", "Message": "bad key"}},
        "GetCostAndUsage",
    )

    with pytest.raises(AwsBillingError) as exc:
        fetch_aws_spend_last_30_days("AKIA_BAD", "secret")

    assert exc.value.status_code == 403
    assert "Invalid AWS credentials" in str(exc.value)


@patch("app.infrastructure.billing.aws_cost_explorer.boto3.client")
def test_access_denied_maps_to_permission_error(mock_client_factory: MagicMock) -> None:
    mock_client = MagicMock()
    mock_client_factory.return_value = mock_client
    mock_client.get_cost_and_usage.side_effect = ClientError(
        {"Error": {"Code": "AccessDeniedException", "Message": "not authorized"}},
        "GetCostAndUsage",
    )

    with pytest.raises(AwsBillingError) as exc:
        fetch_aws_spend_last_30_days("AKIA_TEST", "secret")

    assert exc.value.status_code == 403
    assert "Cost Explorer permissions" in str(exc.value)
