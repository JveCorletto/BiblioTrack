//<script src="~/js/usuarios/MisLibros.js"></script>
$(document).ready(function () {
    verificarBase();
});

function validateVista() {
    if (!localStorage.getItem("UserToken")) {
        window.location = "/";
        return;
    }
    var api = localStorage.getItem('apiURL');
    var pkg = {
        Token: localStorage.getItem("UserToken"),
        URL: window.location.hash.replace('#', '')
    };

    BiblioTrackHttp.request({
        type: 'POST',
        url: api + 'Authentication/ValidateView',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado != null) {
                if (data.resultado == 1) {
                    loadMyBooks();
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