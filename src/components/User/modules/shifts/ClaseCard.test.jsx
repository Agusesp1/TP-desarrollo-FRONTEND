import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi } from 'vitest';
import ClaseCard from './ClaseCard';

const shiftBase = {
  id: 10,
  startTime: '09:00',
  endTime: '10:00',
  capacity_maximo: 20,
  cupos_ocupados: 5,
  esta_lleno: false,
  reservado_por_mi: false,
  mi_reservation_id: null,
  activity: {
    name: 'Spinning',
    duration: 45,
    capacity: 20,
  },
  teacher: {
    name: 'Carlos',
    lastname: 'Gómez',
  },
  branch: {
    name: 'Sede Centro',
  },
};

describe('ClaseCard - Test unitario de componente', () => {
  test('renderiza los datos principales de la clase, horario, profesor, sede y cupos disponibles', () => {
    render(
      <ClaseCard
        shift={shiftBase}
        index={0}
        esMismoDia={true}
        onPedirReserva={vi.fn()}
        onPedirCancelar={vi.fn()}
      />
    );

    expect(screen.getByText('SPINNING')).toBeInTheDocument();
    expect(screen.getByText('09:00 - 10:00 hs')).toBeInTheDocument();
    expect(screen.getByText('GYM • 45 MIN')).toBeInTheDocument();
    expect(screen.getByText('Carlos Gómez')).toBeInTheDocument();
    expect(screen.getByText('SEDE CENTRO')).toBeInTheDocument();
    expect(screen.getByText('5/20')).toBeInTheDocument();
    expect(screen.getByText('15 libres')).toBeInTheDocument();
  });

  test('permite hacer clic en "Reservar Turno" el mismo día y llama a onPedirReserva con el turno', async () => {
    const user = userEvent.setup();
    const onPedirReserva = vi.fn();

    render(
      <ClaseCard
        shift={shiftBase}
        index={0}
        esMismoDia={true}
        onPedirReserva={onPedirReserva}
        onPedirCancelar={vi.fn()}
      />
    );

    const botonReservar = screen.getByRole('button', { name: 'Reservar Turno' });
    expect(botonReservar).toBeEnabled();

    await user.click(botonReservar);

    expect(onPedirReserva).toHaveBeenCalledTimes(1);
    expect(onPedirReserva).toHaveBeenCalledWith(shiftBase);
  });

  test('muestra el badge "✓ Reservado" y permite cancelar llamando a onPedirCancelar', async () => {
    const user = userEvent.setup();
    const onPedirCancelar = vi.fn();
    const shiftReservado = {
      ...shiftBase,
      reservado_por_mi: true,
      mi_reservation_id: 77,
    };

    render(
      <ClaseCard
        shift={shiftReservado}
        index={1}
        esMismoDia={true}
        onPedirReserva={vi.fn()}
        onPedirCancelar={onPedirCancelar}
      />
    );

    expect(screen.getByText('✓ Reservado')).toBeInTheDocument();

    const botonCancelar = screen.getByRole('button', { name: 'Cancelar' });
    await user.click(botonCancelar);

    expect(onPedirCancelar).toHaveBeenCalledTimes(1);
    expect(onPedirCancelar).toHaveBeenCalledWith(77, 'Spinning');
  });

  test('deshabilita la reserva y muestra "Cupo Lleno" / "Agotado" cuando no quedan lugares', () => {
    const shiftLleno = {
      ...shiftBase,
      cupos_ocupados: 20,
      esta_lleno: true,
    };

    render(
      <ClaseCard
        shift={shiftLleno}
        index={2}
        esMismoDia={true}
        onPedirReserva={vi.fn()}
        onPedirCancelar={vi.fn()}
      />
    );

    expect(screen.getByText('Agotado')).toBeInTheDocument();
    const botonLleno = screen.getByRole('button', { name: 'Cupo Lleno' });
    expect(botonLleno).toBeDisabled();
  });

  test('deshabilita la reserva y muestra "Solo en el día" cuando no corresponde a la fecha de hoy', () => {
    render(
      <ClaseCard
        shift={shiftBase}
        index={0}
        esMismoDia={false}
        onPedirReserva={vi.fn()}
        onPedirCancelar={vi.fn()}
      />
    );

    const botonDeshabilitado = screen.getByRole('button', { name: 'Solo en el día' });
    expect(botonDeshabilitado).toBeDisabled();
  });
});
