from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.list_decision_reports_response_200 import ListDecisionReportsResponse200
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    plan_id: str | Unset = UNSET,
    execution_id: str | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["plan_id"] = plan_id

    params["execution_id"] = execution_id

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/decision-reports",
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> ListDecisionReportsResponse200 | None:
    if response.status_code == 200:
        response_200 = ListDecisionReportsResponse200.from_dict(response.json())

        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[ListDecisionReportsResponse200]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    plan_id: str | Unset = UNSET,
    execution_id: str | Unset = UNSET,
) -> Response[ListDecisionReportsResponse200]:
    """
    Args:
        plan_id (str | Unset):
        execution_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListDecisionReportsResponse200]
    """

    kwargs = _get_kwargs(
        plan_id=plan_id,
        execution_id=execution_id,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    *,
    client: AuthenticatedClient | Client,
    plan_id: str | Unset = UNSET,
    execution_id: str | Unset = UNSET,
) -> ListDecisionReportsResponse200 | None:
    """
    Args:
        plan_id (str | Unset):
        execution_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListDecisionReportsResponse200
    """

    return sync_detailed(
        client=client,
        plan_id=plan_id,
        execution_id=execution_id,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    plan_id: str | Unset = UNSET,
    execution_id: str | Unset = UNSET,
) -> Response[ListDecisionReportsResponse200]:
    """
    Args:
        plan_id (str | Unset):
        execution_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[ListDecisionReportsResponse200]
    """

    kwargs = _get_kwargs(
        plan_id=plan_id,
        execution_id=execution_id,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    plan_id: str | Unset = UNSET,
    execution_id: str | Unset = UNSET,
) -> ListDecisionReportsResponse200 | None:
    """
    Args:
        plan_id (str | Unset):
        execution_id (str | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        ListDecisionReportsResponse200
    """

    return (
        await asyncio_detailed(
            client=client,
            plan_id=plan_id,
            execution_id=execution_id,
        )
    ).parsed
