from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.list_audit_events_response_200 import ListAuditEventsResponse200
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    client_type: str | Unset = UNSET,
    operation: str | Unset = UNSET,
    correlation_id: str | Unset = UNSET,
    resource_type: str | Unset = UNSET,
    resource_id: str | Unset = UNSET,
    outcome: str | Unset = UNSET,
    cursor: int | Unset = UNSET,
    limit: int | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["client_type"] = client_type

    params["operation"] = operation

    params["correlation_id"] = correlation_id

    params["resource_type"] = resource_type

    params["resource_id"] = resource_id

    params["outcome"] = outcome

    params["cursor"] = cursor

    params["limit"] = limit

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/audit-events",
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ListAuditEventsResponse200 | None:
    if response.status_code == 200:
        response_200 = ListAuditEventsResponse200.from_dict(response.json())

        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ListAuditEventsResponse200]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    client_type: str | Unset = UNSET,
    operation: str | Unset = UNSET,
    correlation_id: str | Unset = UNSET,
    resource_type: str | Unset = UNSET,
    resource_id: str | Unset = UNSET,
    outcome: str | Unset = UNSET,
    cursor: int | Unset = UNSET,
    limit: int | Unset = UNSET,
) -> Response[ListAuditEventsResponse200]:
    """
    Args:
        client_type (str | Unset):
        operation (str | Unset):
        correlation_id (str | Unset):
        resource_type (str | Unset):
        resource_id (str | Unset):
        outcome (str | Unset):
        cursor (int | Unset):
        limit (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListAuditEventsResponse200]
    """

    kwargs = _get_kwargs(
        client_type=client_type,
        operation=operation,
        correlation_id=correlation_id,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        cursor=cursor,
        limit=limit,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    *,
    client: AuthenticatedClient | Client,
    client_type: str | Unset = UNSET,
    operation: str | Unset = UNSET,
    correlation_id: str | Unset = UNSET,
    resource_type: str | Unset = UNSET,
    resource_id: str | Unset = UNSET,
    outcome: str | Unset = UNSET,
    cursor: int | Unset = UNSET,
    limit: int | Unset = UNSET,
) -> ListAuditEventsResponse200 | None:
    """
    Args:
        client_type (str | Unset):
        operation (str | Unset):
        correlation_id (str | Unset):
        resource_type (str | Unset):
        resource_id (str | Unset):
        outcome (str | Unset):
        cursor (int | Unset):
        limit (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListAuditEventsResponse200
    """

    return sync_detailed(
        client=client,
        client_type=client_type,
        operation=operation,
        correlation_id=correlation_id,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        cursor=cursor,
        limit=limit,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    client_type: str | Unset = UNSET,
    operation: str | Unset = UNSET,
    correlation_id: str | Unset = UNSET,
    resource_type: str | Unset = UNSET,
    resource_id: str | Unset = UNSET,
    outcome: str | Unset = UNSET,
    cursor: int | Unset = UNSET,
    limit: int | Unset = UNSET,
) -> Response[ListAuditEventsResponse200]:
    """
    Args:
        client_type (str | Unset):
        operation (str | Unset):
        correlation_id (str | Unset):
        resource_type (str | Unset):
        resource_id (str | Unset):
        outcome (str | Unset):
        cursor (int | Unset):
        limit (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListAuditEventsResponse200]
    """

    kwargs = _get_kwargs(
        client_type=client_type,
        operation=operation,
        correlation_id=correlation_id,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        cursor=cursor,
        limit=limit,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    client_type: str | Unset = UNSET,
    operation: str | Unset = UNSET,
    correlation_id: str | Unset = UNSET,
    resource_type: str | Unset = UNSET,
    resource_id: str | Unset = UNSET,
    outcome: str | Unset = UNSET,
    cursor: int | Unset = UNSET,
    limit: int | Unset = UNSET,
) -> ListAuditEventsResponse200 | None:
    """
    Args:
        client_type (str | Unset):
        operation (str | Unset):
        correlation_id (str | Unset):
        resource_type (str | Unset):
        resource_id (str | Unset):
        outcome (str | Unset):
        cursor (int | Unset):
        limit (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListAuditEventsResponse200
    """

    return (
        await asyncio_detailed(
            client=client,
            client_type=client_type,
            operation=operation,
            correlation_id=correlation_id,
            resource_type=resource_type,
            resource_id=resource_id,
            outcome=outcome,
            cursor=cursor,
            limit=limit,
        )
    ).parsed
