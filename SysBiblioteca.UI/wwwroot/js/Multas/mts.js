$(document).ready(function () {
    verificarBase();
});

function validateVista() {
    if (!localStorage.getItem("UserToken")) {
        window.location = "/";
        return;
    }
    var pkg = {
        Token: localStorage.getItem("UserToken"),
        URL: window.location.hash.replace('#', '')
    };
    var api = localStorage.getItem('apiURL');

    BiblioTrackHttp.request({
        type: 'POST',
        url: api + 'Authentication/ValidateView',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado != null) {
                if (data.resultado == 1) {
                    loadMultasPendientes();
                    loadMultasPagadas();
                }
                else {
                    window.location = "../../../";
                }
            }
            else {
                window.location = "../../../";
            }
        },
        error: function (data) {
            $('#mainContainer').empty().append($('<p>', { class: 'text-danger', text: BiblioTrackHttp.message(data) }));
        }
    });
}

function resetForm() {
    $('#dataMulta').trigger('reset');
    $("#miniaturaContainer").html(null);
    $("#miniaturaComprobanteContainer").html(null);
    sessionStorage.removeItem("ComprobantePago");
}