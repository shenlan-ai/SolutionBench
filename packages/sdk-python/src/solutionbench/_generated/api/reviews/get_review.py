from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.error_envelope import ErrorEnvelope
from ...models.review_session import ReviewSession
from ...types import Response


def _get_kwargs(
    run_id: str,
    review_id: str,
) -> dict[str, Any]:

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/runs/{run_id}/reviews/{review_id}".format(
            run_id=quote(str(run_id), safe=""),
            review_id=quote(str(review_id), safe=""),
        ),
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ErrorEnvelope | ReviewSession | None:
    if response.status_code == 200:
        response_200 = ReviewSession.from_dict(response.json())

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
) -> Response[ErrorEnvelope | ReviewSession]:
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
) -> Response[ErrorEnvelope | ReviewSession]:
    """
    Args:
        run_id (str):
        review_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | ReviewSession]
    """

    kwargs = _get_kwargs(
        run_id=run_id,
        review_id=review_id,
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
) -> ErrorEnvelope | ReviewSession | None:
    """
    Args:
        run_id (str):
        review_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | ReviewSession
    """

    return sync_detailed(
        run_id=run_id,
        review_id=review_id,
        client=client,
    ).parsed


async def asyncio_detailed(
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> Response[ErrorEnvelope | ReviewSession]:
    """
    Args:
        run_id (str):
        review_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ErrorEnvelope | ReviewSession]
    """

    kwargs = _get_kwargs(
        run_id=run_id,
        review_id=review_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    run_id: str,
    review_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> ErrorEnvelope | ReviewSession | None:
    """
    Args:
        run_id (str):
        review_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ErrorEnvelope | ReviewSession
    """

    return (
        await asyncio_detailed(
            run_id=run_id,
            review_id=review_id,
            client=client,
        )
    ).parsed
