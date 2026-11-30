from http import HTTPStatus
from typing import Any, cast
from urllib.parse import quote

import httpx

from ...client import AuthenticatedClient, Client
from ...types import Response, UNSET
from ... import errors

from ...models.create_run_x_solution_bench_client import CreateRunXSolutionBenchClient
from ...models.error_envelope import ErrorEnvelope
from ...models.run import Run
from ...models.run_create import RunCreate
from ...types import UNSET, Unset
from typing import cast



def _get_kwargs(
    *,
    body: RunCreate,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateRunXSolutionBenchClient | Unset = UNSET,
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
        "url": "/api/v1/runs",
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs



def _parse_response(*, client: AuthenticatedClient | Client, response: httpx.Response) -> ErrorEnvelope | Run | None:
    if response.status_code == 201:
        response_201 = Run.from_dict(response.json())



        return response_201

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


def _build_response(*, client: AuthenticatedClient | Client, response: httpx.Response) -> Response[ErrorEnvelope | Run]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    body: RunCreate,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateRunXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,

) -> Response[ErrorEnvelope | Run]:
    """ 
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateRunXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (RunCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | Run]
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
    body: RunCreate,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateRunXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,

) -> ErrorEnvelope | Run | None:
    """ 
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateRunXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (RunCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | Run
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
    body: RunCreate,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateRunXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,

) -> Response[ErrorEnvelope | Run]:
    """ 
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateRunXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (RunCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | Run]
     """


    kwargs = _get_kwargs(
        body=body,
idempotency_key=idempotency_key,
x_solution_bench_client=x_solution_bench_client,
x_correlation_id=x_correlation_id,

    )

    response = await client.get_async_httpx_client().request(
        **kwargs
    )

    return _build_response(client=client, response=response)

async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    body: RunCreate,
    idempotency_key: str | Unset = UNSET,
    x_solution_bench_client: CreateRunXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,

) -> ErrorEnvelope | Run | None:
    """ 
    Args:
        idempotency_key (str | Unset):
        x_solution_bench_client (CreateRunXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):
        body (RunCreate):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | Run
     """


    return (await asyncio_detailed(
        client=client,
body=body,
idempotency_key=idempotency_key,
x_solution_bench_client=x_solution_bench_client,
x_correlation_id=x_correlation_id,

    )).parsed
