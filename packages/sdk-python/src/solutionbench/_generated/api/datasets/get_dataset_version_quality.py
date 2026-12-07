from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.error_envelope import ErrorEnvelope
from ...models.get_dataset_version_quality_response_200 import GetDatasetVersionQualityResponse200
from ...types import UNSET, Response, Unset


def _get_kwargs(
    version_id: str,
    *,
    training_version: str | Unset = UNSET,
    drift_threshold: float | Unset = 0.1,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["training_version"] = training_version

    params["drift_threshold"] = drift_threshold

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/dataset-versions/{version_id}/quality".format(
            version_id=quote(str(version_id), safe=""),
        ),
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ErrorEnvelope | GetDatasetVersionQualityResponse200 | None:
    if response.status_code == 200:
        response_200 = GetDatasetVersionQualityResponse200.from_dict(response.json())

        return response_200

    if response.status_code == 404:
        response_404 = ErrorEnvelope.from_dict(response.json())

        return response_404

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ErrorEnvelope | GetDatasetVersionQualityResponse200]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    version_id: str,
    *,
    client: AuthenticatedClient | Client,
    training_version: str | Unset = UNSET,
    drift_threshold: float | Unset = 0.1,
) -> Response[ErrorEnvelope | GetDatasetVersionQualityResponse200]:
    """
    Args:
        version_id (str):
        training_version (str | Unset):
        drift_threshold (float | Unset):  Default: 0.1.

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | GetDatasetVersionQualityResponse200]
    """

    kwargs = _get_kwargs(
        version_id=version_id,
        training_version=training_version,
        drift_threshold=drift_threshold,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    version_id: str,
    *,
    client: AuthenticatedClient | Client,
    training_version: str | Unset = UNSET,
    drift_threshold: float | Unset = 0.1,
) -> ErrorEnvelope | GetDatasetVersionQualityResponse200 | None:
    """
    Args:
        version_id (str):
        training_version (str | Unset):
        drift_threshold (float | Unset):  Default: 0.1.

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | GetDatasetVersionQualityResponse200
    """

    return sync_detailed(
        version_id=version_id,
        client=client,
        training_version=training_version,
        drift_threshold=drift_threshold,
    ).parsed


async def asyncio_detailed(
    version_id: str,
    *,
    client: AuthenticatedClient | Client,
    training_version: str | Unset = UNSET,
    drift_threshold: float | Unset = 0.1,
) -> Response[ErrorEnvelope | GetDatasetVersionQualityResponse200]:
    """
    Args:
        version_id (str):
        training_version (str | Unset):
        drift_threshold (float | Unset):  Default: 0.1.

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | GetDatasetVersionQualityResponse200]
    """

    kwargs = _get_kwargs(
        version_id=version_id,
        training_version=training_version,
        drift_threshold=drift_threshold,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    version_id: str,
    *,
    client: AuthenticatedClient | Client,
    training_version: str | Unset = UNSET,
    drift_threshold: float | Unset = 0.1,
) -> ErrorEnvelope | GetDatasetVersionQualityResponse200 | None:
    """
    Args:
        version_id (str):
        training_version (str | Unset):
        drift_threshold (float | Unset):  Default: 0.1.

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | GetDatasetVersionQualityResponse200
    """

    return (
        await asyncio_detailed(
            version_id=version_id,
            client=client,
            training_version=training_version,
            drift_threshold=drift_threshold,
        )
    ).parsed
