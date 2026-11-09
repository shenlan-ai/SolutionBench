"""python-code@2 方案代码；使用阿里云 OpenAPI ACS3-HMAC-SHA256。"""

import hashlib
import hmac
import json
import uuid
from datetime import UTC, datetime
from urllib.parse import urlencode


def run(input, context):
    image = context.http("GET", input["input"])
    if image.status != 200:
        raise ValueError(f"image download failed: HTTP {image.status}")

    endpoint = context.options["endpoint"]
    query = urlencode({"Type": context.options.get("recognize_type", "Advanced")})
    body = image.body
    payload_hash = hashlib.sha256(body).hexdigest()
    headers = {
        "content-type": "application/octet-stream",
        "x-acs-action": "RecognizeAllText",
        "x-acs-version": "2021-07-07",
        "x-acs-date": datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "x-acs-signature-nonce": str(uuid.uuid4()),
        "x-acs-content-sha256": payload_hash,
    }
    signed = {"host": endpoint, **headers}
    signed_names = ";".join(sorted(signed))
    canonical_headers = "".join(f"{key}:{signed[key].strip()}\n" for key in sorted(signed))
    canonical_request = "\n".join(
        [
            "POST",
            "/",
            query,
            canonical_headers,
            signed_names,
            payload_hash,
        ]
    )
    string_to_sign = (
        "ACS3-HMAC-SHA256\n" + hashlib.sha256(canonical_request.encode("utf-8")).hexdigest()
    )
    signature = hmac.new(
        context.secret("access_key_secret").encode("utf-8"),
        string_to_sign.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    access_key_id = context.secret("access_key_id")
    headers["Authorization"] = (
        f"ACS3-HMAC-SHA256 Credential={access_key_id},"
        f"SignedHeaders={signed_names},Signature={signature}"
    )
    response = context.http("POST", f"https://{endpoint}/?{query}", headers=headers, body=body)
    result = response.json()
    if response.status != 200:
        # Preserve a safe vendor error code without credentials or request headers.
        raise ValueError(f"Aliyun OCR HTTP {response.status}: {result.get('Code', 'Unknown')}")
    data = result.get("Data", {})
    if isinstance(data, str):
        data = json.loads(data)
    if not isinstance(data, dict) or not isinstance(data.get("Content"), str):
        raise ValueError("Aliyun OCR response is missing Data.Content")
    return context.result(
        {"text": data["Content"]},
        {"response": result},
        provider_request_id=result.get("RequestId", ""),
    )
