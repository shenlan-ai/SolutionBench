from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.create_solution_x_solution_bench_client import CreateSolutionXSolutionBenchClient
from ...models.error_envelope import ErrorEnvelope
from ...models.solution import Solution
from ...models.solution_from_template_request import SolutionFromTemplateRequest
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    body: SolutionFromTemplateRequest,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateSolutionXSolutionBenchClient | Unset = UNSET,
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
        "url": "/api/v1/solutions",
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ErrorEnvelope | Solution | None:
    if response.status_code == 201:
        response_201 = Solution.from_dict(response.json())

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
) -> Response[ErrorEnvelope | Solution]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: SolutionFromTemplateRequest,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateSolutionXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[ErrorEnvelope | Solution]:
    """
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateSolutionXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SolutionFromTemplateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | Solution]
    """

    kwargs = _get_kwargs(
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
    *,
    client: AuthenticatedClient | Client,
    body: SolutionFromTemplateRequest,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateSolutionXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> ErrorEnvelope | Solution | None:
    """
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateSolutionXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SolutionFromTemplateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | Solution
    """

    return sync_detailed(
        client=client,
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: SolutionFromTemplateRequest,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateSolutionXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[ErrorEnvelope | Solution]:
    """
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateSolutionXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SolutionFromTemplateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | Solution]
    """

    kwargs = _get_kwargs(
        body=body,
        idempotency_key=idempotency_key,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    body: SolutionFromTemplateRequest,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateSolutionXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> ErrorEnvelope | Solution | None:
    """
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateSolutionXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (SolutionFromTemplateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | Solution
    """

    return (
        await asyncio_detailed(
            client=client,
            body=body,
            idempotency_key=idempotency_key,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
