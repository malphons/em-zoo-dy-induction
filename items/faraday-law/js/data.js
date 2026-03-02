/* ============================================================
   Faraday's Law of Induction — Item Data
   Defines field functions and configuration for the interactive
   Faraday's law visualization: changing B flux through a loop
   and the induced circulating E field.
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

    /* Parameters for time-varying B field */
    omega: 2.0,          // angular frequency of B oscillation (rad/s)
    B0: 1.0,             // peak magnetic field amplitude
    loopRadius: 2.0,     // radius of the conducting loop
    time: 0,             // current time (updated by animation)

    /**
     * Magnetic field B_z(x, y, t) — uniform, time-varying field
     * pointing in/out of the page within a region.
     * B_z = B0 * cos(omega * t)  (uniform within the loop region)
     */
    magneticFieldZ: function (x, y, t) {
        if (t === undefined) t = this.time;
        return this.B0 * Math.cos(this.omega * t);
    },

    /**
     * dB/dt — time derivative of B_z, drives the induced E field.
     */
    dBdt: function (t) {
        if (t === undefined) t = this.time;
        return -this.B0 * this.omega * Math.sin(this.omega * t);
    },

    /**
     * Magnetic flux through the loop: Phi_B = B_z * pi * R^2
     */
    magneticFlux: function (t) {
        if (t === undefined) t = this.time;
        var Bz = this.magneticFieldZ(0, 0, t);
        return Bz * Math.PI * this.loopRadius * this.loopRadius;
    },

    /**
     * Induced EMF = -dPhi_B/dt = -pi * R^2 * dB/dt
     */
    inducedEMF: function (t) {
        if (t === undefined) t = this.time;
        return -Math.PI * this.loopRadius * this.loopRadius * this.dBdt(t);
    },

    /**
     * Induced E field (circulating) from Faraday's law.
     * By symmetry for a uniform dB/dt region:
     *   E_theta = -(r/2) * dB/dt   for r <= R
     *   E_theta = -(R^2)/(2r) * dB/dt   for r > R
     *
     * Returns { x: Ex, y: Ey } in Cartesian coordinates.
     */
    inducedEField: function (x, y, t) {
        if (t === undefined) t = this.time;
        var r = Math.sqrt(x * x + y * y);
        if (r < 0.05) return { x: 0, y: 0 };

        var dbdt = this.dBdt(t);
        var R = this.loopRadius;
        var Etheta;

        if (r <= R) {
            // Inside the loop region
            Etheta = -0.5 * r * dbdt;
        } else {
            // Outside the loop region
            Etheta = -0.5 * (R * R / r) * dbdt;
        }

        // Convert tangential (theta-hat) to Cartesian:
        // theta-hat = (-sin(theta), cos(theta)) = (-y/r, x/r)
        var Ex = Etheta * (-y / r);
        var Ey = Etheta * (x / r);
        return { x: Ex, y: Ey };
    },

    /**
     * Combined field function for the diagram module.
     * Returns induced E field at (x, y).
     */
    electricField: function (x, y) {
        return this.inducedEField(x, y, this.time);
    },

    /* Preset configurations */
    presets: {
        slow: { omega: 1.0, B0: 1.0 },
        medium: { omega: 2.0, B0: 1.0 },
        fast: { omega: 4.0, B0: 1.0 },
        strong: { omega: 2.0, B0: 2.0 }
    }
};
