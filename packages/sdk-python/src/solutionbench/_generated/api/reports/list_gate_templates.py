from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.list_gate_templates_response_200 import ListGateTemplatesResponse200
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    run_group_id: str | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["run_group_id"] = run_group_id

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/gate-templates",
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ListGateTemplatesResponse200 | None:
    if response.status_code == 200:
        response_200 = ListGateTemplatesResponse200.from_dict(response.json())

        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ListGateTemplatesResponse200]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    run_group_id: str | Unset = UNSET,
) -> Response[ListGateTemplatesResponse200]:
    """
    Args:
        run_group_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListGateTemplatesResponse200]
    """

    kwargs = _get_kwargs(
        run_group_id=run_group_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    *,
    client: AuthenticatedClient | Client,
    run_group_id: str | Unset = UNSET,
) -> ListGateTemplatesResponse200 | None:
    """
    Args:
        run_group_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListGateTemplatesResponse200
    """

    return sync_detailed(
        client=client,
        run_group_id=run_group_id,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    run_group_id: str | Unset = UNSET,
) -> Response[ListGateTemplatesResponse200]:
    """
    Args:
        run_group_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListGateTemplatesResponse200]
    """

    kwargs = _get_kwargs(
        run_group_id=run_group_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    run_group_id: str | Unset = UNSET,
) -> ListGateTemplatesResponse200 | None:
    """
    Args:
        run_group_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListGateTemplatesResponse200
    """

    return (
        await asyncio_detailed(
            client=client,
            run_group_id=run_group_id,
        )
    ).parsed
