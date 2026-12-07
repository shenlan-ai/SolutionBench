from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.regression_schedule_trigger_skipped import RegressionScheduleTriggerSkipped
from ...models.regression_schedule_triggered import RegressionScheduleTriggered
from ...types import UNSET, Response, Unset


def _get_kwargs(
    schedule_id: str,
    *,
    force: bool | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["force"] = force

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/api/v1/regression-schedules/{schedule_id}/trigger".format(
            schedule_id=quote(str(schedule_id), safe=""),
        ),
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> RegressionScheduleTriggerSkipped | RegressionScheduleTriggered | None:
    if response.status_code == 200:
        response_200 = RegressionScheduleTriggerSkipped.from_dict(response.json())

        return response_200

    if response.status_code == 202:
        response_202 = RegressionScheduleTriggered.from_dict(response.json())

        return response_202

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[RegressionScheduleTriggerSkipped | RegressionScheduleTriggered]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    schedule_id: str,
    *,
    client: AuthenticatedClient | Client,
    force: bool | Unset = UNSET,
) -> Response[RegressionScheduleTriggerSkipped | RegressionScheduleTriggered]:
    """
    Args:
        schedule_id (str):
        force (bool | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[RegressionScheduleTriggerSkipped | RegressionScheduleTriggered]
    """

    kwargs = _get_kwargs(
        schedule_id=schedule_id,
        force=force,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    schedule_id: str,
    *,
    client: AuthenticatedClient | Client,
    force: bool | Unset = UNSET,
) -> RegressionScheduleTriggerSkipped | RegressionScheduleTriggered | None:
    """
    Args:
        schedule_id (str):
        force (bool | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        RegressionScheduleTriggerSkipped | RegressionScheduleTriggered
    """

    return sync_detailed(
        schedule_id=schedule_id,
        client=client,
        force=force,
    ).parsed


async def asyncio_detailed(
    schedule_id: str,
    *,
    client: AuthenticatedClient | Client,
    force: bool | Unset = UNSET,
) -> Response[RegressionScheduleTriggerSkipped | RegressionScheduleTriggered]:
    """
    Args:
        schedule_id (str):
        force (bool | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[RegressionScheduleTriggerSkipped | RegressionScheduleTriggered]
    """

    kwargs = _get_kwargs(
        schedule_id=schedule_id,
        force=force,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    schedule_id: str,
    *,
    client: AuthenticatedClient | Client,
    force: bool | Unset = UNSET,
) -> RegressionScheduleTriggerSkipped | RegressionScheduleTriggered | None:
    """
    Args:
        schedule_id (str):
        force (bool | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        RegressionScheduleTriggerSkipped | RegressionScheduleTriggered
    """

    return (
        await asyncio_detailed(
            schedule_id=schedule_id,
            client=client,
            force=force,
        )
    ).parsed
