from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.confirm_dataset_import_x_solution_bench_client import (
    ConfirmDatasetImportXSolutionBenchClient,
)
from ...models.dataset_version import DatasetVersion
from ...models.error_envelope import ErrorEnvelope
from ...models.schema_confirmation import SchemaConfirmation
from ...types import UNSET, Response, Unset


def _get_kwargs(
    import_id: str,
    *,
    body: SchemaConfirmation,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ConfirmDatasetImportXSolutionBenchClient | Unset = UNSET,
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
        "url": "/api/v1/import-sessions/{import_id}/confirm".format(
            import_id=quote(str(import_id), safe=""),
        ),
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> DatasetVersion | ErrorEnvelope | None:
    if response.status_code == 201:
        response_201 = DatasetVersion.from_dict(response.json())

        return response_201

    if response.status_code == 400:
        response_400 = ErrorEnvelope.from_dict(response.json())

        return response_400

    if response.status_code == 404:
        response_404 = ErrorEnvelope.from_dict(response.json())

        return response_404

    if response.status_code == 409:
        response_409 = ErrorEnvelope.from_dict(response.json())

        return response_409

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[DatasetVersion | ErrorEnvelope]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    import_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SchemaConfirmation,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ConfirmDatasetImportXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[DatasetVersion | ErrorEnvelope]:
    """
    Args:
        import_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ConfirmDatasetImportXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SchemaConfirmation):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DatasetVersion | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        import_id=import_id,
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
    import_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SchemaConfirmation,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ConfirmDatasetImportXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> DatasetVersion | ErrorEnvelope | None:
    """
    Args:
        import_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ConfirmDatasetImportXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SchemaConfirmation):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DatasetVersion | ErrorEnvelope
    """

    return sync_detailed(
        import_id=import_id,
        client=client,
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    import_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SchemaConfirmation,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ConfirmDatasetImportXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[DatasetVersion | ErrorEnvelope]:
    """
    Args:
        import_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ConfirmDatasetImportXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SchemaConfirmation):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DatasetVersion | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        import_id=import_id,
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    import_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SchemaConfirmation,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: ConfirmDatasetImportXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> DatasetVersion | ErrorEnvelope | None:
    """
    Args:
        import_id (str):
        idempotency_key (str | Unset):
        x_solution_bench_client (ConfirmDatasetImportXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SchemaConfirmation):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DatasetVersion | ErrorEnvelope
    """

    return (
        await asyncio_detailed(
            import_id=import_id,
            client=client,
            body=body,
            idempotency_key=idempotency_key,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
