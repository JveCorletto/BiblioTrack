function getLoan(IdPrestamo) {
    var pkg = {
        IdPrestamo: IdPrestamo,

        Token: localStorage.getItem("UserToken"),
        ActualRute: window.location.hash.replace('#', '')
    };
    var api = localStorage.getItem('apiURL');

    BiblioTrackHttp.request({
        requireData: true,
        type: 'POST',
        url: api + 'Devoluciones/GetLoan',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado == 1) {
                $('#IdPrestamo').val(data.datos.idPrestamo);

                $('#Usuario').val(data.datos.usuario).attr("disabled", true);
                $('#DUI').val(data.datos.dui).attr("disabled", true);
                $('#Telefono').val(data.datos.telefono).attr("disabled", true);
                $('#Correo').val(data.datos.correo).attr("disabled", true);

                $('#UsuarioEntrego').val(data.datos.usuarioEntrego).attr("disabled", true);
                $('#DiasPrestamo').val(data.datos.diasPrestamo).attr("disabled", true);
                $('#FechaPrestamo').val(data.datos.fechaPrestamo).attr("disabled", true);

                $('#Libro').val(data.datos.libro.libro).attr("disabled", true);
                var img = $('<img>').attr('src', data.datos.libro.fotoLibro);
                img.css('max-width', '100%');
                img.css('max-height', '100%');
                $('#miniaturaContainer').html(null);
                $('#miniaturaContainer').append(img);

                $('#StatusPrestamo').html(null);
                $('#StatusPrestamo').html('<div class="alert alert-' + getclass(data.datos.estado) + ' text-center font-weight-bolder" role="alert">' + String(data.datos.estado).toUpperCase() + '</div>');
            }
            else {
                Swal.fire({
                    title: 'Información',
                    icon: "warning",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                }).then(function () {
                    $("#btnCancel").click();
                });
            }
        }
    });
}

function getclass(estado) {
    var cssClass = "";

    switch (estado) {
        case "A tiempo":
            cssClass = 'success'
            break;
        case "Demorado":
            cssClass = 'danger'
            break;
        case "Pendiente":
            cssClass = 'warning'
            break;
    }

    return cssClass;
}

$("#btnRecibir").click(function () {
    var pkg = {
        IdPrestamo: parseInt($("#IdPrestamo").val()),

        Token: localStorage.getItem("UserToken"),
        ActualRute: window.location.hash.replace('#', '')
    };
    var api = localStorage.getItem('apiURL');

    BiblioTrackHttp.request({
        // Resultado 1 confirma la devolucion sin datos; resultado 2 incluye la multa.
        type: 'POST',
        url: api + 'Devoluciones/FinishLoan',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado == 1) {
                Swal.fire({
                    title: 'Exito',
                    icon: "success",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                }).then(function () {
                    $("#btnCancel").click();
                    loadPrestamosActivos();
                    loadPrestamosFinalizados();
                });
            }
            else if (data.resultado == 2) {
                if (!data.datos || typeof data.datos !== 'object' || Array.isArray(data.datos)) {
                    Swal.fire({ icon: 'error', text: 'El servidor no devolvió los datos de la multa.' });
                    return;
                }
                $('#retrasoAlert').text(data.mensaje);

                $('#UsuarioMulta').val(data.datos.usuario);
                $('#FechaPrestamoMulta').val(String(data.datos.fechaPrestamo).split('T')[0] + ' ' + String(data.datos.fechaPrestamo).split('T')[1]);
                $('#DiasPrestamoMulta').val(data.datos.diasPrestamo);
                $('#DiasRetrazo').val(data.datos.diasExcedidos);

                const valorMonetario = data.datos.penalizacion;
                const monto = Number(valorMonetario);
                if (valorMonetario == null || String(valorMonetario).trim() === '' || !Number.isFinite(monto) || monto < 0) {
                    Swal.fire({ icon: 'error', text: 'El monto de la multa no es válido.' });
                    return;
                }
                const [dolares, centavos] = monto.toFixed(2).split('.');
                $('#dollars').val(dolares);
                $('#cents').text('.' + centavos);

                $('#staticMulta').modal('show');
            }
            else {
                Swal.fire({
                    title: 'Información',
                    icon: "warning",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                });
            }
        }
    });
});

$("#btnCobrar").click(function () {
    var pkg = {
        IdPrestamo: parseInt($("#IdPrestamo").val()),
        DiasRetraso: parseInt($("#DiasRetrazo").val()),
        Monto: parseFloat($("#dollars").val() + $("#cents").text()),

        Token: localStorage.getItem("UserToken"),
        ActualRute: window.location.hash.replace('#', '')
    };
    var api = localStorage.getItem('apiURL');

    BiblioTrackHttp.request({
        type: 'POST',
        url: api + 'Devoluciones/PayFine',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado == 1) {
                Swal.fire({
                    title: 'Exito',
                    icon: "success",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                }).then(function () {
                    $("#btnCancelMulta").click();
                    $("#btnCancel").click();
                    loadPrestamosActivos();
                    loadPrestamosFinalizados();
                });
            }
            else {
                Swal.fire({
                    title: 'Información',
                    icon: "warning",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                });
            }
        }
    });
});

$("#btnGenerar").click(function () {
    var pkg = {
        IdPrestamo: parseInt($("#IdPrestamo").val()),
        DiasRetraso: parseInt($("#DiasRetrazo").val()),
        Monto: parseFloat($("#dollars").val() + $("#cents").text()),

        Token: localStorage.getItem("UserToken"),
        ActualRute: window.location.hash.replace('#', '')
    };
    var api = localStorage.getItem('apiURL');

    BiblioTrackHttp.request({
        type: 'POST',
        url: api + 'Multas/GenerateInvoce',
        contentType: "Application/json",
        data: JSON.stringify(pkg),
        success: function (data) {
            if (data.resultado == 1) {
                Swal.fire({
                    title: 'Exito',
                    icon: "success",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                }).then(function () {
                    $("#btnCancelMulta").click();
                    $("#btnCancel").click();
                });
            }
            else {
                Swal.fire({
                    title: 'Información',
                    icon: "warning",
                    text: data.mensaje,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                });
            }
        }
    });
});