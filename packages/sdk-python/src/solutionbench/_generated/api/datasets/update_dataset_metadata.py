from http import HTTPStatus
from typing import Any, cast
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.dataset import Dataset
from ...models.dataset_create import DatasetCreate
from ...models.error_envelope import ErrorEnvelope
from ...models.update_dataset_metadata_x_solution_bench_client import (
    UpdateDatasetMetadataXSolutionBenchClient,
)
from ...types import UNSET, Response, Unset


def _get_kwargs(
    dataset_id: str,
    *,
    body: DatasetCreate,
    x_solution_bench_client: UpdateDatasetMetadataXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    if not isinstance(x_solution_bench_client, Unset):
        headers["X-SolutionBench-Client"] = str(x_solution_bench_client)

    if not isinstance(x_correlation_id, Unset):
        headers["X-Correlation-ID"] = x_correlation_id

    _kwargs: dict[str, Any] = {
        "method": "put",
        "url": "/api/v1/datasets/{dataset_id}".format(
            dataset_id=quote(str(dataset_id), safe=""),
        ),
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Any | Dataset | ErrorEnvelope | None:
    if response.status_code == 200:
        response_200 = Dataset.from_dict(response.json())

        return response_200

    if response.status_code == 400:
        response_400 = ErrorEnvelope.from_dict(response.json())

        return response_400

    if response.status_code == 404:
        response_404 = ErrorEnvelope.from_dict(response.json())

        return response_404

    if response.status_code == 410:
        response_410 = cast(Any, None)
        return response_410

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[Any | Dataset | ErrorEnvelope]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: DatasetCreate,
    x_solution_bench_client: UpdateDatasetMetadataXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[Any | Dataset | ErrorEnvelope]:
    """Update dataset metadata without changing immutable versions.

    Args:
        dataset_id (str):
        x_solution_bench_client (UpdateDatasetMetadataXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (DatasetCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Any | Dataset | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        dataset_id=dataset_id,
        body=body,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: DatasetCreate,
    x_solution_bench_client: UpdateDatasetMetadataXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Any | Dataset | ErrorEnvelope | None:
    """Update dataset metadata without changing immutable versions.

    Args:
        dataset_id (str):
        x_solution_bench_client (UpdateDatasetMetadataXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (DatasetCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Any | Dataset | ErrorEnvelope
    """

    return sync_detailed(
        dataset_id=dataset_id,
        client=client,
        body=body,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: DatasetCreate,
    x_solution_bench_client: UpdateDatasetMetadataXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[Any | Dataset | ErrorEnvelope]:
    """Update dataset metadata without changing immutable versions.

    Args:
        dataset_id (str):
        x_solution_bench_client (UpdateDatasetMetadataXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (DatasetCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Any | Dataset | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        dataset_id=dataset_id,
        body=body,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: DatasetCreate,
    x_solution_bench_client: UpdateDatasetMetadataXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Any | Dataset | ErrorEnvelope | None:
    """Update dataset metadata without changing immutable versions.

    Args:
        dataset_id (str):
        x_solution_bench_client (UpdateDatasetMetadataXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (DatasetCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Any | Dataset | ErrorEnvelope
    """

    return (
        await asyncio_detailed(
            dataset_id=dataset_id,
            client=client,
            body=body,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
