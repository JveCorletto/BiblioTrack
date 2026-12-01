(function (global) {
    'use strict';

    function replyFrom(xhr) {
        if (xhr && xhr.responseJSON && typeof xhr.responseJSON === 'object') {
            return xhr.responseJSON;
        }
        if (xhr && typeof xhr.responseText === 'string') {
            try { return JSON.parse(xhr.responseText); } catch (_) { /* Not JSON. */ }
        }
        return null;
    }

    function message(xhr, textStatus) {
        var reply = replyFrom(xhr);
        if (reply) {
            var detail = reply.mensaje || reply.Mensaje;
            if (typeof detail === 'string' && detail.trim()) return detail;
            if (reply.errors && typeof reply.errors === 'object') {
                var errors = Object.values(reply.errors).flat().filter(function (item) {
                    return typeof item === 'string' && item.trim();
                });
                if (errors.length) return errors.join('\n');
            }
            if (typeof reply.title === 'string' && reply.title.trim()) return reply.title;
        }
        if (textStatus === 'parsererror') return 'El servidor devolvió una respuesta no válida.';
        if (textStatus === 'timeout') return 'La solicitud excedió el tiempo de espera.';
        var status = xhr && xhr.status;
        if (status === 0) return 'No se pudo establecer comunicación con el servidor.';
        if (status === 400) return 'La solicitud no pudo ser procesada.';
        if (status === 401) return 'La sesión no es válida. Inicie sesión nuevamente.';
        if (status === 403) return 'No tiene permiso para realizar esta operación.';
        if (status === 404) return 'El recurso solicitado no está disponible.';
        if (status >= 500) return 'Ocurrió un error interno del servidor.';
        return 'Ocurrió un error al procesar la solicitud. Intente nuevamente.';
    }

    function showError(xhr, textStatus) {
        var text = message(xhr, textStatus);
        var alert = global.Swal || global.swal;
        if (alert && typeof alert.fire === 'function') {
            return alert.fire({ title: 'Error', text: text, icon: 'error', confirmButtonText: 'Aceptar' });
        }
        global.alert(text);
        return Promise.resolve();
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // Keep HTTP failures separate from the application's business result codes.
    // Only list/catalog callbacks explicitly marked failureReply receive a synthetic failure reply.
    function request(options) {
        var settings = Object.assign({}, options);
        var success = settings.success;
        var failure = settings.error;
        var expectsReply = settings.expectReply !== false;
        var requireData = settings.requireData === true;
        var failureReply = settings.failureReply === true;
        delete settings.expectReply;
        delete settings.requireData;
        delete settings.failureReply;
        if (expectsReply) settings.dataType = 'json';

        function onError(xhr, textStatus, errorThrown) {
            if (textStatus === 'abort') return;
            if (typeof failure === 'function') {
                failure.call(this, xhr, textStatus, errorThrown);
            } else if (failureReply && typeof success === 'function') {
                success.call(this, { resultado: 0, mensaje: message(xhr, textStatus), datos: null }, textStatus, xhr);
            } else {
                showError(xhr, textStatus);
            }
        }

        settings.error = onError;
        settings.success = function (data, textStatus, xhr) {
            if (expectsReply) {
                var valid = data && typeof data === 'object' && !Array.isArray(data) &&
                    Object.prototype.hasOwnProperty.call(data, 'resultado') &&
                    (data.resultado === null || Number.isInteger(data.resultado));
                if (!valid || (requireData && data.resultado === 1 && data.datos == null)) {
                    onError.call(this, { status: xhr && xhr.status, responseJSON: { mensaje: 'El servidor devolvió una respuesta incompleta o no válida.' } }, 'parsererror');
                    return;
                }
                if (data.resultado !== 1 && !data.mensaje) {
                    data.mensaje = 'La operación no pudo ser completada.';
                }
            }
            if (typeof success === 'function') success.call(this, data, textStatus, xhr);
        };
        return global.jQuery.ajax(settings);
    }

    global.BiblioTrackHttp = { request: request, message: message, showError: showError, escapeHtml: escapeHtml };
})(window);
