/* ============================================================
   Displacement Current (Maxwell-Ampere) — Item Data
   Defines field functions and configuration for the interactive
   displacement current visualization: a charging capacitor with
   E field in the gap and B field from displacement current.
   ============================================================ */
window.EMZoo = window.EMZoo || {};
window.EMZoo.itemData = {
    config: {
        width: 800,
        height: 500,
        xDomain: [-5, 5],
        yDomain: [-5, 5],
        accentColor: '#f0883e',
        xLabel: 'x (m)',
        yLabel: 'y (m)',
        showAxes: true,
        showGrid: true
    },

    /* Capacitor geometry */
    plateSep: 2.0,        // half-separation between plates (plates at x = +/- plateSep)
    plateRadius: 2.5,     // "radius" of the plates (extent in y)

    /* Current and field parameters */
    I0: 1.0,              // peak current amplitude
    omega: 2.0,           // angular frequency (rad/s)
    time: 0,              // current time (updated by animation)

    /* Physical constants (normalized for visualization) */
    mu0: 1.0,
    eps0: 1.0,

    /**
     * Conduction current I(t) = I0 * cos(omega * t)
     */
    conductionCurrent: function (t) {
        if (t === undefined) t = this.time;
        return this.I0 * Math.cos(this.omega * t);
    },

    /**
     * E field in the capacitor gap (between the plates).
     * E is approximately uniform and points in the x direction.
     * E_x = (Q / eps0 A) which grows as the capacitor charges.
     * For visualization: E_x proportional to sin(omega * t).
     */
    electricFieldInGap: function (x, y, t) {
        if (t === undefined) t = this.time;
        var s = this.plateSep;

        // Only nonzero between the plates
        if (Math.abs(x) > s || Math.abs(y) > this.plateRadius) {
            return { x: 0, y: 0 };
        }

        // E_x proportional to accumulated charge ~ integral of I ~ sin(omega*t)
        var Ex = (this.I0 / (this.omega * this.eps0)) * Math.sin(this.omega * t);
        return { x: Ex, y: 0 };
    },

    /**
     * dE/dt in the gap — this is what produces the displacement current.
     * dE_x/dt = (I0 / eps0) * cos(omega * t)
     */
    dEdt: function (x, y, t) {
        if (t === undefined) t = this.time;
        var s = this.plateSep;
        if (Math.abs(x) > s || Math.abs(y) > this.plateRadius) {
            return { x: 0, y: 0 };
        }
        var dEx = (this.I0 / this.eps0) * Math.cos(this.omega * t);
        return { x: dEx, y: 0 };
    },

    /**
     * Displacement current density: J_d = eps0 * dE/dt
     */
    displacementCurrentDensity: function (x, y, t) {
        var dE = this.dEdt(x, y, t);
        return { x: this.eps0 * dE.x, y: this.eps0 * dE.y };
    },

    /**
     * B field from displacement current (Maxwell-Ampere law).
     * Inside the gap, by symmetry (Amperian loop around the axis):
     *   B_theta = (mu0 * eps0 / 2) * r * dE_x/dt   for r < plateRadius
     *   B_theta = (mu0 * eps0 * R^2) / (2r) * dE_x/dt   for r >= plateRadius
     *
     * Here r is the distance from the axis (x-axis in the gap center),
     * measured in the y-z plane. In our 2D slice, r = |y|.
     *
     * For the wire regions (outside the gap), B comes from conduction current:
     *   B_theta = mu0 * I / (2 pi r)
     *
     * Returns { x: Bx, y: By } — note B circulates around the x-axis,
     * so in the x-y plane: B is in the z direction for the wire portions,
     * and we show the circulation pattern.
     */
    magneticField: function (x, y, t) {
        if (t === undefined) t = this.time;
        var s = this.plateSep;
        var R = this.plateRadius;
        var r = Math.abs(y);
        if (r < 0.1) r = 0.1; // avoid singularity

        var Btheta = 0;

        if (Math.abs(x) <= s) {
            // Inside the gap: displacement current produces B
            var dExdt = (this.I0 / this.eps0) * Math.cos(this.omega * t);
            if (r < R) {
                Btheta = 0.5 * this.mu0 * this.eps0 * r * dExdt;
            } else {
                Btheta = 0.5 * this.mu0 * this.eps0 * (R * R / r) * dExdt;
            }
        } else {
            // Outside the gap: conduction current produces B
            var I = this.conductionCurrent(t);
            Btheta = this.mu0 * I / (2 * Math.PI * r);
        }

        // B circulates around x-axis. In x-y plane:
        // For current flowing in +x direction, B_theta direction:
        // If y > 0: B points in -z (out of our 2D view, shown as circulation)
        // We represent the circulation as vectors tangent to circles around the wire axis.
        // In our 2D cross-section, the circulation of B around the x-axis
        // appears as: Bx = 0, By component from the circulation pattern.
        // Actually for a wire along x, B circulates in y-z plane.
        // In x-y slice: Bx component from circulation around x-axis.
        // sign: right-hand rule for current in +x => B in +theta (counterclockwise in y-z)
        var sign = y >= 0 ? -1 : 1;  // determines circulation direction
        var Bx = sign * Btheta;
        return { x: Bx, y: 0 };
    },

    /**
     * Combined E field for the full scene:
     * Shows E field in the gap.
     */
    electricField: function (x, y) {
        return this.electricFieldInGap(x, y, this.time);
    },

    /* Preset configurations */
    presets: {
        slow: { omega: 1.0, I0: 1.0 },
        medium: { omega: 2.0, I0: 1.0 },
        fast: { omega: 4.0, I0: 1.0 },
        strong: { omega: 2.0, I0: 2.0 }
    }
};
