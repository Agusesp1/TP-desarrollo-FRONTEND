import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Button, Spinner, Badge } from 'react-bootstrap';
import { generarDias, shiftAplicaEnDia, formatearFechaLegible } from './helpers';

export const ModalConfirmarReserva = ({
  modalReserva,
  setModalReserva,
  guardando,
  dateHoyISO,
  onConfirmar
}) => {
  const shift = modalReserva.shift;

  return (
    <Modal 
      show={modalReserva.open} 
      onHide={() => !guardando && setModalReserva({ open: false, shift: null })} 
      centered
      className="dark-modal"
    >
      <Modal.Header closeButton closeVariant="white" className="border-0 pb-0">
        <Modal.Title className="text-white fw-bold fs-5">
          Confirmar Reserva
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        {shift && (
          <div>
            <p className="text-secondary small mb-3">
              Estás a punto de reservar tu lugar en la siguiente clase:
            </p>

            <div className="reservation-detail-box p-3 mb-3">
              <h5 className="fw-bold text-white mb-2">
                {shift.activity?.name?.toUpperCase()}
              </h5>
              <div className="reservation-detail-item mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>Hoy ({dateHoyISO}) de {shift.startTime} a {shift.endTime} hs</span>
              </div>
              <div className="reservation-detail-item mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>{shift.branch?.name} ({shift.branch?.address})</span>
              </div>
              <div className="reservation-detail-item mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>Profesor: {shift.teacher ? `${shift.teacher.name} ${shift.teacher.lastname}` : 'Sin Asignar'}</span>
              </div>
              <div className="reservation-detail-item">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
                <span>Cupos disponibles actuales: <strong className="text-success">{shift.cupos_disponibles}</strong></span>
              </div>
            </div>

            <div className="p-2 rounded bg-dark border border-secondary border-opacity-25 small text-secondary">
              💡 <span className="text-light">Importante:</span> Presentate con 5 minutos de anticipación y calzado deportivo adecuado.
            </div>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer className="border-0 pt-0">
        <Button 
          variant="outline-secondary" 
          className="rounded-pill px-3" 
          onClick={() => setModalReserva({ open: false, shift: null })}
          disabled={guardando}
        >
          Volver
        </Button>
        <Button 
          variant="primary" 
          className="hero-btn rounded-pill px-4 fw-bold" 
          onClick={onConfirmar}
          disabled={guardando}
        >
          {guardando ? (
            <>
              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
              Confirmando...
            </>
          ) : (
            'Confirmar Reserva'
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export const ModalCancelarReserva = ({
  modalCancelar,
  setModalCancelar,
  guardando,
  onConfirmar
}) => {
  return (
    <Modal 
      show={modalCancelar.open} 
      onHide={() => !guardando && setModalCancelar({ open: false, reservationId: null, nameClase: '' })} 
      centered
      className="dark-modal"
    >
      <Modal.Header closeButton closeVariant="white" className="border-0 pb-0">
        <Modal.Title className="text-white fw-bold fs-5">
          Cancelar Reserva
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        <p className="text-light mb-2">
          ¿Estás seguro de que deseas cancelar tu turno para <strong>{modalCancelar.nameClase}</strong>?
        </p>
        <p className="text-secondary small mb-0">
          Tu lugar será liberado inmediatamente para que otro socio pueda reservarlo.
        </p>
      </Modal.Body>
      <Modal.Footer className="border-0 pt-0">
        <Button 
          variant="outline-secondary" 
          className="rounded-pill px-3" 
          onClick={() => setModalCancelar({ open: false, reservationId: null, nameClase: '' })}
          disabled={guardando}
        >
          Conservar Turno
        </Button>
        <Button 
          variant="outline-danger" 
          className="rounded-pill px-4 fw-bold" 
          onClick={onConfirmar}
          disabled={guardando}
        >
          {guardando ? (
            <>
              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
              Cancelando...
            </>
          ) : (
            'Sí, Cancelar Turno'
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export const ModalModificarReserva = ({
  modalModificar,
  setModalModificar,
  user,
  dateHoyISO,
  apiBase,
  guardando,
  onConfirmar
}) => {
  const reservation = modalModificar.reservation;
  const shiftActual = reservation?.shift;
  const activityId = shiftActual?.activity_id || shiftActual?.activity?.id;

  const diasVentana = useMemo(() => generarDias(8), []);

  const [shiftsActividad, setShiftsActividad] = useState([]);
  const [shiftsDelDia, setShiftsDelDia] = useState([]);
  const [fechaDestino, setFechaDestino] = useState(dateHoyISO);
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const [cargandoActividad, setCargandoActividad] = useState(false);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);

  // 1. Al abrir el modal, cargar todos los turnos activos de la actividad para saber qué días se dicta
  useEffect(() => {
    if (!modalModificar.open || !reservation || !activityId) return;

    let cancelado = false;
    const cargarTurnosActividad = async () => {
      setCargandoActividad(true);
      setSelectedShiftId(null);

      try {
        const res = await fetch(`${apiBase}/shifts?soloActivos=true&activity_id=${activityId}`);
        const data = await res.json();
        if (cancelado) return;

        const lista = data.success ? (data.shifts || []) : [];
        setShiftsActividad(lista);

        // Calcular qué días de la ventana tienen turnos de esta actividad
        const diasValidos = diasVentana.filter((d) =>
          lista.some((s) => shiftAplicaEnDia(s.dayOfWeek, d.id))
        );

        const fechaInicialReserva = reservation.date >= dateHoyISO ? reservation.date : dateHoyISO;
        const otrosTurnosMismoDia = lista.filter(
          (s) => shiftAplicaEnDia(s.dayOfWeek, fechaInicialReserva) && s.id !== reservation.shift_id
        );

        if (otrosTurnosMismoDia.length > 0) {
          setFechaDestino(fechaInicialReserva);
        } else {
          // Si en el día actual no hay otros horarios, preseleccionar el próximo día disponible de la actividad
          const otroDiaValido = diasValidos.find((d) => d.id !== reservation.date);
          if (otroDiaValido) {
            setFechaDestino(otroDiaValido.id);
          } else {
            setFechaDestino(fechaInicialReserva);
          }
        }
      } catch (err) {
        console.error('Error al cargar días disponibles de la actividad:', err);
        setShiftsActividad([]);
      } finally {
        if (!cancelado) setCargandoActividad(false);
      }
    };

    cargarTurnosActividad();
    return () => {
      cancelado = true;
    };
  }, [modalModificar.open, reservation, activityId, apiBase, dateHoyISO, diasVentana]);

  // 2. Cargar cupos reales para la fecha destino seleccionada
  useEffect(() => {
    if (!modalModificar.open || !reservation || !activityId || !fechaDestino) return;

    let cancelado = false;
    const cargarHorariosFecha = async () => {
      setCargandoHorarios(true);
      setSelectedShiftId(null);

      try {
        const userParam = user?.id ? `&user_id=${user.id}` : '';
        const res = await fetch(
          `${apiBase}/shifts?soloActivos=true&activity_id=${activityId}&date=${fechaDestino}${userParam}`
        );
        const data = await res.json();
        if (cancelado) return;

        if (data.success) {
          const filtrados = (data.shifts || []).filter((s) =>
            shiftAplicaEnDia(s.dayOfWeek, fechaDestino)
          );
          setShiftsDelDia(filtrados);
        } else {
          setShiftsDelDia([]);
        }
      } catch (err) {
        console.error('Error al cargar horarios de la fecha destino:', err);
        setShiftsDelDia([]);
      } finally {
        if (!cancelado) setCargandoHorarios(false);
      }
    };

    cargarHorariosFecha();
    return () => {
      cancelado = true;
    };
  }, [modalModificar.open, reservation, activityId, fechaDestino, apiBase, user?.id]);

  // Días habilitados en la ventana de los próximos 7 días según la programación de la actividad
  const diasHabilitadosMap = useMemo(() => {
    const map = {};
    diasVentana.forEach((d) => {
      map[d.id] = shiftsActividad.some((s) => shiftAplicaEnDia(s.dayOfWeek, d.id));
    });
    return map;
  }, [diasVentana, shiftsActividad]);

  const esActividadDiasEspecificos = useMemo(() => {
    const habilitadosCount = Object.values(diasHabilitadosMap).filter(Boolean).length;
    return shiftsActividad.length > 0 && habilitadosCount < diasVentana.length;
  }, [diasHabilitadosMap, shiftsActividad.length, diasVentana.length]);

  const handleCerrar = () => {
    if (!guardando) {
      setModalModificar({ open: false, reservation: null });
    }
  };

  return (
    <Modal
      show={modalModificar.open}
      onHide={handleCerrar}
      centered
      size="md"
      className="dark-modal"
    >
      <Modal.Header closeButton closeVariant="white" className="border-0 pb-0">
        <Modal.Title className="text-white fw-bold fs-5 d-flex align-items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: 'var(--secondary-accent)' }}
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          Modificar Reserva
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {reservation && shiftActual && (
          <div>
            {/* Resumen de la reserva actual */}
            <div className="reservation-detail-box p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
                <span className="text-secondary small fw-semibold text-uppercase" style={{ letterSpacing: '0.4px' }}>
                  Reserva Actual
                </span>
                <Badge bg="success" className="rounded-pill px-2 py-1">
                  {reservation.date === dateHoyISO ? 'Hoy' : formatearFechaLegible(reservation.date)}
                </Badge>
              </div>
              <h6 className="fw-bold text-white mb-2">
                {shiftActual.activity?.name?.toUpperCase() || 'CLASE'}
              </h6>
              <div className="reservation-detail-item mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>{shiftActual.startTime} - {shiftActual.endTime} hs</span>
              </div>
              <div className="reservation-detail-item">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>{shiftActual.branch?.name || 'Sede General'}</span>
              </div>
            </div>

            {/* Selector de día */}
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="text-white small fw-semibold">1. Elegí el día</span>
                {esActividadDiasEspecificos && (
                  <span className="small" style={{ color: 'var(--brand-highlight)', fontSize: '0.75rem' }}>
                    Solo días con clase habilitados
                  </span>
                )}
              </div>

              {cargandoActividad ? (
                <div className="text-center py-3">
                  <Spinner animation="border" size="sm" variant="primary" />
                  <span className="text-secondary small ms-2">Consultando días disponibles...</span>
                </div>
              ) : (
                <div className="modal-dates-scroll">
                  {diasVentana.map((d) => {
                    const habilitado = !!diasHabilitadosMap[d.id];
                    const activo = fechaDestino === d.id;
                    return (
                      <div
                        key={d.id}
                        className={`date-card date-card-compact ${activo ? 'active' : ''} ${!habilitado ? 'date-card-disabled' : ''}`}
                        onClick={() => habilitado && setFechaDestino(d.id)}
                        title={habilitado ? `${d.dayNombre} ${d.dayNumero} ${d.monthNombre}` : 'Esta actividad no se dicta este día'}
                      >
                        {d.esHoy && <span className="hoy-tag">HOY</span>}
                        <span className="day-num">{d.dayNumero}</span>
                        <span className="day-nom">{d.dayNombre}</span>
                        {habilitado && <div className="dot-indicator"></div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selector de horario disponible para ese día */}
            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-white small fw-semibold">
                  2. Elegí el nuevo horario ({fechaDestino === dateHoyISO ? 'Hoy' : formatearFechaLegible(fechaDestino)})
                </span>
              </div>

              {cargandoHorarios ? (
                <div className="text-center py-4">
                  <Spinner animation="border" size="sm" variant="primary" />
                  <p className="text-secondary small mt-2 mb-0">Sincronizando cupos disponibles...</p>
                </div>
              ) : shiftsDelDia.length === 0 ? (
                <div className="reservation-detail-box p-3 text-center text-secondary small">
                  No hay horarios disponibles para esta actividad en la fecha seleccionada. Probá con otro día habilitado arriba.
                </div>
              ) : (
                <div className="modify-shifts-list">
                  {shiftsDelDia.map((s) => {
                    const esTurnoActual =
                      s.id === reservation.shift_id && fechaDestino === reservation.date;
                    const yaReservadoOtro = s.reservado_por_mi && !esTurnoActual;
                    const lleno = s.esta_lleno && !esTurnoActual;
                    const deshabilitado = esTurnoActual || yaReservadoOtro || lleno;
                    const seleccionado = selectedShiftId === s.id && !deshabilitado;

                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={deshabilitado}
                        className={`modify-shift-option ${seleccionado ? 'selected' : ''} ${deshabilitado ? 'disabled' : ''}`}
                        onClick={() => !deshabilitado && setSelectedShiftId(s.id)}
                      >
                        <div className="d-flex justify-content-between align-items-center gap-2">
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <span className="time-tag rounded px-2 py-1 fw-bold" style={{ fontSize: '0.82rem' }}>
                              {s.startTime} - {s.endTime} hs
                            </span>
                            <div>
                              <div className="text-white small fw-semibold">
                                {s.branch?.name || 'Sede General'}
                              </div>
                              <div className="text-secondary" style={{ fontSize: '0.76rem' }}>
                                {s.teacher
                                  ? `Prof. ${s.teacher.name} ${s.teacher.lastname}`
                                  : 'Profesor del Staff'}
                              </div>
                            </div>
                          </div>

                          <div className="text-end flex-shrink-0">
                            {esTurnoActual ? (
                              <Badge bg="secondary" className="rounded-pill px-2 py-1">
                                Turno actual
                              </Badge>
                            ) : yaReservadoOtro ? (
                              <Badge bg="success" className="rounded-pill px-2 py-1">
                                Ya reservado
                              </Badge>
                            ) : lleno ? (
                              <Badge bg="danger" className="rounded-pill px-2 py-1">
                                Agotado
                              </Badge>
                            ) : (
                              <span
                                className="small fw-semibold"
                                style={{ color: seleccionado ? 'var(--brand-highlight)' : '#10b981' }}
                              >
                                {s.cupos_disponibles} libres
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer className="border-0 pt-0">
        <Button
          variant="outline-secondary"
          className="rounded-pill px-3"
          onClick={handleCerrar}
          disabled={guardando}
        >
          Volver
        </Button>
        <Button
          variant="primary"
          className="hero-btn rounded-pill px-4 fw-bold"
          onClick={() => onConfirmar(reservation.id, selectedShiftId, fechaDestino)}
          disabled={guardando || !selectedShiftId}
        >
          {guardando ? (
            <>
              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
              Guardando...
            </>
          ) : (
            'Confirmar Cambio'
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
