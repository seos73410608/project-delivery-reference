package com.seos.common.exception;

import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.common.exception.code.CommonErrorCode;
import com.seos.common.exception.code.ErrorCode;
import com.seos.common.response.ApiResponse;
import jakarta.persistence.OptimisticLockException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Business Exception
     */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(
            BusinessException exception
    ) {

        ErrorCode errorCode = exception.getErrorCode();

        log.warn(
                "[BusinessException] code={}, message={}",
                errorCode.getCode(),
                errorCode.getMessage()
        );

        return ResponseEntity
                .status(errorCode.getHttpStatus())
                .body(ApiResponse.fail(errorCode));
    }

    /**
     * Optimistic Lock Conflict (409)
     */
    @ExceptionHandler({
            OptimisticLockingFailureException.class,
            OptimisticLockException.class
    })
    public ResponseEntity<ApiResponse<Void>> handleOptimisticLockConflict(
            Exception exception
    ) {

        ErrorCode errorCode =
                ConfigurationItemErrorCode.CI_VERSION_CONFLICT;

        log.warn(
                "[OptimisticLockConflict] message={}",
                exception.getMessage()
        );

        return ResponseEntity
                .status(errorCode.getHttpStatus())
                .body(ApiResponse.fail(errorCode));
    }

    /**
     * Request Binding / Validation Exception (400)
     */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<ApiResponse<Void>> handleBindException(
            BindException exception
    ) {

        log.warn(
                "[BindException] message={}",
                exception.getMessage()
        );

        return ResponseEntity
                .status(CommonErrorCode.INVALID_PARAMETER.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INVALID_PARAMETER));
    }

    /**
     * Invalid Request Body / JSON Parsing Exception (400)
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Void>> handleHttpMessageNotReadable(
            HttpMessageNotReadableException exception
    ) {

        log.warn(
                "[HttpMessageNotReadableException] message={}",
                exception.getMessage()
        );

        return ResponseEntity
                .status(CommonErrorCode.INVALID_PARAMETER.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INVALID_PARAMETER));
    }

    /**
     * Request Parameter Type Mismatch (400)
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatchException(
            MethodArgumentTypeMismatchException exception
    ) {

        log.warn(
                "[MethodArgumentTypeMismatchException] parameter={}, value={}",
                exception.getName(),
                exception.getValue()
        );

        return ResponseEntity
                .status(CommonErrorCode.INVALID_PARAMETER.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INVALID_PARAMETER));
    }

    /**
     * Missing Required Request Parameter (400)
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiResponse<Void>> handleMissingRequestParameter(
            MissingServletRequestParameterException exception
    ) {

        log.warn(
                "[MissingServletRequestParameterException] parameter={}",
                exception.getParameterName()
        );

        return ResponseEntity
                .status(CommonErrorCode.INVALID_REQUEST.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INVALID_REQUEST));
    }

    /**
     * Data Integrity Violation (400)
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleDataIntegrityViolation(
            DataIntegrityViolationException exception
    ) {

        log.warn(
                "[DataIntegrityViolationException] message={}",
                exception.getMostSpecificCause().getMessage()
        );

        return ResponseEntity
                .status(CommonErrorCode.INVALID_REQUEST.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INVALID_REQUEST));
    }

    /**
     * Access Denied (403)
     */
    @ExceptionHandler(AuthorizationDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthorizationDenied(
            AuthorizationDeniedException exception
    ) {

        log.warn("Access Denied");

        return ResponseEntity
                .status(CommonErrorCode.ACCESS_DENIED.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.ACCESS_DENIED));
    }

    /**
     * Unexpected Exception
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(
            Exception exception
    ) {

        log.error("Unexpected Exception", exception);

        return ResponseEntity
                .status(CommonErrorCode.INTERNAL_SERVER_ERROR.getHttpStatus())
                .body(ApiResponse.fail(CommonErrorCode.INTERNAL_SERVER_ERROR));
    }
}