from http import HTTPStatus
from typing import Any, cast
from urllib.parse import quote

import httpx

from ...client import AuthenticatedClient, Client
from ...types import Response, UNSET
from ... import errors

from ...models.upload_session import UploadSession
from ...types import File, FileTypes
from ...types import UNSET, Unset
from io import BytesIO
from typing import cast



def _get_kwargs(
    upload_id: str,
    *,
    body: File,
    offset: int,
    x_chunk_sha256: str | Unset = UNSET,

) -> dict[str, Any]:
    headers: dict[str, Any] = {}
    if not isinstance(x_chunk_sha256, Unset):
        headers["X-Chunk-SHA256"] = x_chunk_sha256



    

    params: dict[str, Any] = {}

    params["offset"] = offset


    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}


    _kwargs: dict[str, Any] = {
        "method": "put",
        "url": "/api/v1/uploads/{upload_id}/chunks".format(upload_id=quote(str(upload_id), safe=""),),
        "params": params,
    }

    _kwargs["content"] = body.payload
    headers["Content-Type"] = "application/octet-stream"

    _kwargs["headers"] = headers
    return _kwargs



def _parse_response(*, client: AuthenticatedClient | Client, response: httpx.Response) -> UploadSession | None:
    if response.status_code == 200:
        response_200 = UploadSession.from_dict(response.json())



        return response_200

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(*, client: AuthenticatedClient | Client, response: httpx.Response) -> Response[UploadSession]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    upload_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: File,
    offset: int,
    x_chunk_sha256: str | Unset = UNSET,

) -> Response[UploadSession]:
    """ 
    Args:
        upload_id (str):
        offset (int):
        x_chunk_sha256 (str | Unset):
        body (File):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[UploadSession]
     """


    kwargs = _get_kwargs(
        upload_id=upload_id,
body=body,
offset=offset,
x_chunk_sha256=x_chunk_sha256,

    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)

def sync(
    upload_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: File,
    offset: int,
    x_chunk_sha256: str | Unset = UNSET,

) -> UploadSession | None:
    """ 
    Args:
        upload_id (str):
        offset (int):
        x_chunk_sha256 (str | Unset):
        body (File):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        UploadSession
     """


    return sync_detailed(
        upload_id=upload_id,
client=client,
body=body,
offset=offset,
x_chunk_sha256=x_chunk_sha256,

    ).parsed

async def asyncio_detailed(
    upload_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: File,
    offset: int,
    x_chunk_sha256: str | Unset = UNSET,

) -> Response[UploadSession]:
    """ 
    Args:
        upload_id (str):
        offset (int):
        x_chunk_sha256 (str | Unset):
        body (File):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[UploadSession]
     """


    kwargs = _get_kwargs(
        upload_id=upload_id,
body=body,
offset=offset,
x_chunk_sha256=x_chunk_sha256,

    )

    response = await client.get_async_httpx_client().request(
        **kwargs
    )

    return _build_response(client=client, response=response)

async def asyncio(
    upload_id: str,
    *,
    client: AuthenticatedClient | Client,
    body: File,
    offset: int,
    x_chunk_sha256: str | Unset = UNSET,

) -> UploadSession | None:
    """ 
    Args:
        upload_id (str):
        offset (int):
        x_chunk_sha256 (str | Unset):
        body (File):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        UploadSession
     """


    return (await asyncio_detailed(
        upload_id=upload_id,
client=client,
body=body,
offset=offset,
x_chunk_sha256=x_chunk_sha256,

    )).parsed
