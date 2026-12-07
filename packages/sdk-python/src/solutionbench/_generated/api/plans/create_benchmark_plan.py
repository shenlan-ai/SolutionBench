from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.benchmark_plan import BenchmarkPlan
from ...models.benchmark_plan_create import BenchmarkPlanCreate
from ...models.create_benchmark_plan_x_solution_bench_client import (
    CreateBenchmarkPlanXSolutionBenchClient,
)
from ...models.error_envelope import ErrorEnvelope
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    body: BenchmarkPlanCreate,
    x_solution_bench_client: CreateBenchmarkPlanXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    if not isinstance(x_solution_bench_client, Unset):
        headers["X-SolutionBench-Client"] = str(x_solution_bench_client)

    if not isinstance(x_correlation_id, Unset):
        headers["X-Correlation-ID"] = x_correlation_id

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/api/v1/plans",
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> BenchmarkPlan | ErrorEnvelope | None:
    if response.status_code == 201:
        response_201 = BenchmarkPlan.from_dict(response.json())

        return response_201

    if response.status_code == 400:
        response_400 = ErrorEnvelope.from_dict(response.json())

        return response_400

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[BenchmarkPlan | ErrorEnvelope]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: BenchmarkPlanCreate,
    x_solution_bench_client: CreateBenchmarkPlanXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[BenchmarkPlan | ErrorEnvelope]:
    """
    Args:
        x_solution_bench_client (CreateBenchmarkPlanXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (BenchmarkPlanCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[BenchmarkPlan | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        body=body,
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
    body: BenchmarkPlanCreate,
    x_solution_bench_client: CreateBenchmarkPlanXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> BenchmarkPlan | ErrorEnvelope | None:
    """
    Args:
        x_solution_bench_client (CreateBenchmarkPlanXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (BenchmarkPlanCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        BenchmarkPlan | ErrorEnvelope
    """

    return sync_detailed(
        client=client,
        body=body,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: BenchmarkPlanCreate,
    x_solution_bench_client: CreateBenchmarkPlanXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[BenchmarkPlan | ErrorEnvelope]:
    """
    Args:
        x_solution_bench_client (CreateBenchmarkPlanXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (BenchmarkPlanCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[BenchmarkPlan | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        body=body,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    body: BenchmarkPlanCreate,
    x_solution_bench_client: CreateBenchmarkPlanXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> BenchmarkPlan | ErrorEnvelope | None:
    """
    Args:
        x_solution_bench_client (CreateBenchmarkPlanXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (BenchmarkPlanCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        BenchmarkPlan | ErrorEnvelope
    """

    return (
        await asyncio_detailed(
            client=client,
            body=body,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
