from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.list_candidate_snapshots_response_200 import ListCandidateSnapshotsResponse200
from ...types import Response


def _get_kwargs(
    solution_id: str,
) -> dict[str, Any]:

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/solutions/{solution_id}/snapshots".format(
            solution_id=quote(str(solution_id), safe=""),
        ),
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ListCandidateSnapshotsResponse200 | None:
    if response.status_code == 200:
        response_200 = ListCandidateSnapshotsResponse200.from_dict(response.json())

        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ListCandidateSnapshotsResponse200]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    solution_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> Response[ListCandidateSnapshotsResponse200]:
    """
    Args:
        solution_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListCandidateSnapshotsResponse200]
    """

    kwargs = _get_kwargs(
        solution_id=solution_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    solution_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> ListCandidateSnapshotsResponse200 | None:
    """
    Args:
        solution_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListCandidateSnapshotsResponse200
    """

    return sync_detailed(
        solution_id=solution_id,
        client=client,
    ).parsed


async def asyncio_detailed(
    solution_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> Response[ListCandidateSnapshotsResponse200]:
    """
    Args:
        solution_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListCandidateSnapshotsResponse200]
    """

    kwargs = _get_kwargs(
        solution_id=solution_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    solution_id: str,
    *,
    client: AuthenticatedClient | Client,
) -> ListCandidateSnapshotsResponse200 | None:
    """
    Args:
        solution_id (str):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListCandidateSnapshotsResponse200
    """

    return (
        await asyncio_detailed(
            solution_id=solution_id,
            client=client,
        )
    ).parsed
