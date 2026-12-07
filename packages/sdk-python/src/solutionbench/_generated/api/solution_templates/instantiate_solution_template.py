from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.solution import Solution
from ...models.solution_template_instantiate_request import SolutionTemplateInstantiateRequest
from ...types import UNSET, Response, Unset


def _get_kwargs(
    template_id: str,
    *,
    body: SolutionTemplateInstantiateRequest,
    version: str | Unset = UNSET,
) -> dict[str, Any]:
    headers: dict[str, Any] = {}

    params: dict[str, Any] = {}

    params["version"] = version

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "post",
        "url": "/api/v1/solution-templates/{template_id}/instantiate".format(
            template_id=quote(str(template_id), safe=""),
        ),
        "params": params,
    }

    _kwargs["json"] = body.to_dict()

    headers["Content-Type"] = "application/json"

    _kwargs["headers"] = headers
    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Solution | None:
    if response.status_code == 201:
        response_201 = Solution.from_dict(response.json())

        return response_201

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[Solution]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    template_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SolutionTemplateInstantiateRequest,
    version: str | Unset = UNSET,
) -> Response[Solution]:
    """
    Args:
        template_id (str):
        version (str | Unset):
        body (SolutionTemplateInstantiateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Solution]
    """

    kwargs = _get_kwargs(
        template_id=template_id,
        body=body,
        version=version,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    template_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SolutionTemplateInstantiateRequest,
    version: str | Unset = UNSET,
) -> Solution | None:
    """
    Args:
        template_id (str):
        version (str | Unset):
        body (SolutionTemplateInstantiateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Solution
    """

    return sync_detailed(
        template_id=template_id,
        client=client,
        body=body,
        version=version,
    ).parsed


async def asyncio_detailed(
    template_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SolutionTemplateInstantiateRequest,
    version: str | Unset = UNSET,
) -> Response[Solution]:
    """
    Args:
        template_id (str):
        version (str | Unset):
        body (SolutionTemplateInstantiateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[Solution]
    """

    kwargs = _get_kwargs(
        template_id=template_id,
        body=body,
        version=version,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    template_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: SolutionTemplateInstantiateRequest,
    version: str | Unset = UNSET,
) -> Solution | None:
    """
    Args:
        template_id (str):
        version (str | Unset):
        body (SolutionTemplateInstantiateRequest):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Solution
    """

    return (
        await asyncio_detailed(
            template_id=template_id,
            client=client,
            body=body,
            version=version,
        )
    ).parsed
