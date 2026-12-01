$(document).ready(function () {
    verificarBase();

    var diasInput = $('#DiasPrestamo');
    diasInput.on('input', function () {
        var valor = parseInt(diasInput.val());

        $('#validation').empty();
        if (isNaN(valor) || valor <= 0 || valor >= 31) {
            var html = "";
            html += '<div class="alert alert-danger" role="alert">';
            html += '   Ingrese un n&uacute;mero v&aacute;lido (mayor a 0 y menor a 31)';
            html += '</div>';
            $('#validation').html(html);
            diasInput.val('');
        }
    });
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
                    loadPrestamosPendientes();
                    loadPrestamosActivos();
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
    $('#dataLoan').trigger('reset');

    $('#btnSave').show();
    $('#btnCancel').show();
    $('#btnEntregar').hide();

    $('#Libro').attr("disabled", true);
    $('#btnSearchBook').attr("disabled", false);

    $('#Usuario').attr("disabled", true);
    $('#btnSearchUser').attr("disabled", false);

    $('#DiasPrestamo').attr("disabled", false);

    $("#miniaturaContainer").html(null);
    $("#tituloModal").text("Nuevo Prestamo");
}

function resetFormBook() {
    $("#renderLibrosActivos").html(null);
    $('#LibroSearch').val('');

    loadAutores();
    loadGeneros();
}

function resetFormUser() {
    loadUsuarios();
}