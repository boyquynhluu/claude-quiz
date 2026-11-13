package com.claudequiz.common.web;

import com.claudequiz.common.exception.ApiException;
import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.util.Locale;
import java.util.regex.Pattern;

/** Đọc và kiểm tra header X-Client-Id cho mọi tham số kiểu {@link ClientId}. */
@Component
public class ClientIdArgumentResolver implements HandlerMethodArgumentResolver {

    private static final Pattern UUID = Pattern.compile(
            "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return ClientId.class.equals(parameter.getParameterType());
    }

    @Override
    public ClientId resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
                                    NativeWebRequest webRequest, WebDataBinderFactory binderFactory) {
        String raw = webRequest.getHeader(ClientId.HEADER);
        String value = raw == null ? null : raw.trim().toLowerCase(Locale.ROOT);
        if (value == null || !UUID.matcher(value).matches()) {
            throw ApiException.badRequest("Thiếu hoặc sai định danh trình duyệt (" + ClientId.HEADER + ")");
        }
        return new ClientId(value);
    }
}
