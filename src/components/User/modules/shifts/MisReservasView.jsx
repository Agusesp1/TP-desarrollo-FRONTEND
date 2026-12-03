import React from 'react';
import { Button, Badge, Spinner } from 'react-bootstrap';
import { formatearFechaLegible } from './helpers';

const MisReservasView = ({
  cargando,
  misReservas,
  dateHoyISO,
  onPedirModificar,
  onPedirCancelar,
  onVolverAClases
}) => {
  return (
    <div className="mis-reservations-view py-2">
      <div className="d-flex align-items-center justify-content-between mb-3 px-1">
        <h6 className="fw-bold text-white mb-0">Tus Reservas Confirmadas</h6>
        <Badge bg="primary" className="px-3 py-1 rounded-pill">
          Total: {misReservas.length}
        </Badge>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="text-secondary small mt-2">Cargando tus reservas...</p>
        </div>
      ) : misReservas.length === 0 ? (
        <div className="text-center py-5 text-secondary">
          <div className="mb-3 opacity-50">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <p className="fw-medium text-white mb-1">Aún no tienes turnos reservados</p>
          <p className="small mb-3">Selecciona una clase del día de hoy para asegurar tu lugar en el gym.</p>
          <Button variant="primary" size="sm" className="rounded-pill px-4" onClick={onVolverAClases}>
            Ver Clases de Hoy
          </Button>
        </div>
      ) : (
        <div className="row g-3">
          {misReservas.map((reservation) => {
            const t = reservation.shift;
            const esDeHoy = reservation.date === dateHoyISO;
            const esFutura = reservation.date > dateHoyISO;
            const puedeModificar = reservation.date >= dateHoyISO;

            return (
              <div key={reservation.id} className="col-12 col-md-6">
                <div className="clase-card card-reservado p-3 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="time-tag rounded px-2 py-1 fw-bold">
                        {t?.startTime} - {t?.endTime} hs
                      </span>
                      <Badge
                        bg={esDeHoy ? 'success' : esFutura ? 'primary' : 'secondary'}
                        className="rounded-pill px-2 py-1"
                      >
                        {esDeHoy
                          ? '📅 Para Hoy'
                          : esFutura
                          ? `📅 ${formatearFechaLegible(reservation.date)}`
                          : reservation.date}
                      </Badge>
                    </div>
                    <h6 className="fw-bold text-white mb-1 text-truncate">
                      {t?.activity?.name?.toUpperCase() || 'CLASE'}
                    </h6>
                    <p className="text-secondary small mb-2">
                      Profesor: {t?.teacher ? `${t.teacher.name} ${t.teacher.lastname}` : 'Sin Profesor'}
                    </p>
                    <p className="text-secondary small mb-0">
                      Sede: <span className="text-white">{t?.branch?.name || 'Sede Central'}</span>
                    </p>
                  </div>

                  <div className="border-top location-footer pt-3 mt-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span className="text-success small fw-medium">
                      ✓ Lugar confirmado
                    </span>
                    <div className="d-flex align-items-center gap-2">
                      {puedeModificar && (
                        <Button
                          size="sm"
                          className="btn-shift-modify rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center gap-1"
                          onClick={() => onPedirModificar(reservation)}
                          title="Cambiar horario o día de esta reserva"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                          Modificar
                        </Button>
                      )}
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="rounded-pill px-3 py-1"
                        onClick={() => onPedirCancelar(reservation.id, t?.activity?.name || 'Clase')}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MisReservasView;
