from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.error_envelope import ErrorEnvelope
from ...models.import_dataset_x_solution_bench_client import ImportDatasetXSolutionBenchClient
from ...models.import_session import ImportSession
from ...types import UNSET, Response, Unset


def _get_kwargs(
    dataset_id: str,
    *,
    body: Any,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ImportDatasetXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    if not isinstance(idempotency_key, Unset):
        headers["Idempotency-Key"] = idempotency_key

    if not isinstance(x_solution_bench_client, Unset):
        headers["X-SolutionBench-Client"] = str(x_solution_bench_client)

    if not isinstance(x_correlation_id, Unset):
        headers["X-Correlation-ID"] = x_correlation_id

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/api/v1/datasets/{dataset_id}/imports".format(
            dataset_id=quote(str(dataset_id), safe=""),
        ),
    }

    headers["Content-Type"] = "multipart/form-data; boundary=+++"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ErrorEnvelope | ImportSession | None:
    if response.status_code == 202:
        response_202 = ImportSession.from_dict(response.json())

        return response_202

    if response.status_code == 400:
        response_400 = ErrorEnvelope.from_dict(response.json())

        return response_400

    if response.status_code == 404:
        response_404 = ErrorEnvelope.from_dict(response.json())

        return response_404

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ErrorEnvelope | ImportSession]:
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
    body: Any,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ImportDatasetXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[ErrorEnvelope | ImportSession]:
    """
    Args:
        dataset_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ImportDatasetXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (Any):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | ImportSession]
    """

    kwargs = _get_kwargs(
        dataset_id=dataset_id,
        body=body,
        idempotency_key=idempotency_key,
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
    body: Any,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ImportDatasetXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> ErrorEnvelope | ImportSession | None:
    """
    Args:
        dataset_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ImportDatasetXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (Any):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | ImportSession
    """

    return sync_detailed(
        dataset_id=dataset_id,
        client=client,
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: Any,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ImportDatasetXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[ErrorEnvelope | ImportSession]:
    """
    Args:
        dataset_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ImportDatasetXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (Any):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | ImportSession]
    """

    kwargs = _get_kwargs(
        dataset_id=dataset_id,
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    dataset_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: Any,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ImportDatasetXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> ErrorEnvelope | ImportSession | None:
    """
    Args:
        dataset_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ImportDatasetXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (Any):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | ImportSession
    """

    return (
        await asyncio_detailed(
            dataset_id=dataset_id,
            client=client,
            body=body,
            idempotency_key=idempotency_key,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
