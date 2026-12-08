package io.nology.events.common.exceptions;

import org.springframework.http.HttpStatus;

public class ConflictException extends RestException {
    public ConflictException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
