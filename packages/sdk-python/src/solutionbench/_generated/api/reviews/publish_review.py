from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.dataset_version import DatasetVersion
from ...models.error_envelope import ErrorEnvelope
from ...models.publish_review_x_solution_bench_client import PublishReviewXSolutionBenchClient
from ...types import UNSET, Response, Unset


def _get_kwargs(
    run_id: str,
    review_id: str,
    *,
    x_solution_bench_client: PublishReviewXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    if not isinstance(x_solution_bench_client, Unset):
        headers["X-SolutionBench-Client"] = str(x_solution_bench_client)

    if not isinstance(x_correlation_id, Unset):
        headers["X-Correlation-ID"] = x_correlation_id

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/api/v1/runs/{run_id}/reviews/{review_id}/publish".format(
            run_id=quote(str(run_id), safe=""),
            review_id=quote(str(review_id), safe=""),
        ),
    }

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> DatasetVersion | ErrorEnvelope | None:
    if response.status_code == 201:
        response_201 = DatasetVersion.from_dict(response.json())

        return response_201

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
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
    x_solution_bench_client: PublishReviewXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[DatasetVersion | ErrorEnvelope]:
    """
    Args:
        run_id (str):
        review_id (str):
        x_solution_bench_client (PublishReviewXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DatasetVersion | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        run_id=run_id,
        review_id=review_id,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
    x_solution_bench_client: PublishReviewXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> DatasetVersion | ErrorEnvelope | None:
    """
    Args:
        run_id (str):
        review_id (str):
        x_solution_bench_client (PublishReviewXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DatasetVersion | ErrorEnvelope
    """

    return sync_detailed(
        run_id=run_id,
        review_id=review_id,
        client=client,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    ).parsed


async def asyncio_detailed(
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
    x_solution_bench_client: PublishReviewXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> Response[DatasetVersion | ErrorEnvelope]:
    """
    Args:
        run_id (str):
        review_id (str):
        x_solution_bench_client (PublishReviewXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[DatasetVersion | ErrorEnvelope]
    """

    kwargs = _get_kwargs(
        run_id=run_id,
        review_id=review_id,
        x_solution_bench_client=x_solution_bench_client,
        x_correlation_id=x_correlation_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
    x_solution_bench_client: PublishReviewXSolutionBenchClient | Unset = UNSET,
    x_correlation_id: str | Unset = UNSET,
) -> DatasetVersion | ErrorEnvelope | None:
    """
    Args:
        run_id (str):
        review_id (str):
        x_solution_bench_client (PublishReviewXSolutionBenchClient | Unset):
        x_correlation_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        DatasetVersion | ErrorEnvelope
    """

    return (
        await asyncio_detailed(
            run_id=run_id,
            review_id=review_id,
            client=client,
            x_solution_bench_client=x_solution_bench_client,
            x_correlation_id=x_correlation_id,
        )
    ).parsed
