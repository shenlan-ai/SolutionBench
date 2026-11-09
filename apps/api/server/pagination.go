package server

import "errors"

var errInvalidLimit = errors.New("limit must be between 1 and 500")
