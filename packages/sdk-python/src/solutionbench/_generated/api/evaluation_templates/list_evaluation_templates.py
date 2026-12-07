from http import HTTPStatus
from typing import Any

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.evaluation_template_list import EvaluationTemplateList
from ...models.list_evaluation_templates_method_kind import ListEvaluationTemplatesMethodKind
from ...types import UNSET, Response, Unset


def _get_kwargs(
    *,
    method_kind: ListEvaluationTemplatesMethodKind | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    json_method_kind: str | Unset = UNSET
    if not isinstance(method_kind, Unset):
        json_method_kind = method_kind.value

    params["method_kind"] = json_method_kind

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/v1/evaluation-templates",
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> EvaluationTemplateList | None:
    if response.status_code == 200:
        response_200 = EvaluationTemplateList.from_dict(response.json())

        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[EvaluationTemplateList]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    *,
    client: AuthenticatedClient | Client,
    method_kind: ListEvaluationTemplatesMethodKind | Unset = UNSET,
) -> Response[EvaluationTemplateList]:
    """
    Args:
        method_kind (ListEvaluationTemplatesMethodKind | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[EvaluationTemplateList]
    """

    kwargs = _get_kwargs(
        method_kind=method_kind,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    *,
    client: AuthenticatedClient | Client,
    method_kind: ListEvaluationTemplatesMethodKind | Unset = UNSET,
) -> EvaluationTemplateList | None:
    """
    Args:
        method_kind (ListEvaluationTemplatesMethodKind | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        EvaluationTemplateList
    """

    return sync_detailed(
        client=client,
        method_kind=method_kind,
    ).parsed


async def asyncio_detailed(
    *,
    client: AuthenticatedClient | Client,
    method_kind: ListEvaluationTemplatesMethodKind | Unset = UNSET,
) -> Response[EvaluationTemplateList]:
    """
    Args:
        method_kind (ListEvaluationTemplatesMethodKind | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[EvaluationTemplateList]
    """

    kwargs = _get_kwargs(
        method_kind=method_kind,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    *,
    client: AuthenticatedClient | Client,
    method_kind: ListEvaluationTemplatesMethodKind | Unset = UNSET,
) -> EvaluationTemplateList | None:
    """
    Args:
        method_kind (ListEvaluationTemplatesMethodKind | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        EvaluationTemplateList
    """

    return (
        await asyncio_detailed(
            client=client,
            method_kind=method_kind,
        )
    ).parsed
