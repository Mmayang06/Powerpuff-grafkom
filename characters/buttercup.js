import * as THREE from 'three';

export function createButtercup() {
    // warna 
    const material_kulit = new THREE.MeshLambertMaterial({ color: 0xfddac5});
    const material_bayangan_kulit = new THREE.MeshBasicMaterial({ color: 0xa8684c, side: THREE.BackSide });
    const material_mata_hitam = new THREE.MeshLambertMaterial({ color: 0x050505 });
    const material_mata_putih = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const material_mata_hijau = new THREE.MeshLambertMaterial({ color: 0x76c76a });
    const mat_baju_hitam = new THREE.MeshLambertMaterial({ color: 0x0b0b0b });
    const mat_baju_hijau = new THREE.MeshLambertMaterial({ color: 0x76c76a });
    const mat_hitam = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    const mat_putih = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
    const mat_rambut = new THREE.MeshLambertMaterial({color: 0x111111,side: THREE.DoubleSide});

    const buttercup = new THREE.Group();

    // kepala buttercup
    function buatKepala() {
        const kepala_buttercup = new THREE.SphereGeometry(1.2, 48, 48);
        const kepala_mesh = new THREE.Mesh(kepala_buttercup, material_kulit);
        kepala_mesh.scale.set(1.15, 0.95, 0.96);
        return kepala_mesh;
    }
    buttercup.add(buatKepala());

    // rambut buttercup
    function buatRambut() {
        const grup_rambut = new THREE.Group();
        grup_rambut.scale.set(
            1.2 * 1.15 + 0.045,
            1.2 * 0.95 + 0.045,
            1.2 * 0.96 + 0.045
        );

        const maxTheta = Math.PI * 0.999;
        const geo_rambut = new THREE.SphereGeometry(1.0, 96, 48, 0, Math.PI * 2, 0, maxTheta);
        const pos = geo_rambut.attributes.position;

        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            const z = pos.getZ(i);

            const theta = Math.acos(THREE.MathUtils.clamp(y, -1, 1));
            const phi = Math.atan2(z, -x);

            let thetaBatas;
            if (z <= 0) {
                // Bagian belakang kepala
                thetaBatas = Math.PI * 0.78;
            } else {
                const sudut_dahi = Math.abs(phi - Math.PI / 2);

                if (sudut_dahi < 0.12) {
                    // Celah sponi
                    thetaBatas = 0.90 + (sudut_dahi / 0.12) * (1.30 - 0.90);
                } else if (sudut_dahi < 0.76) {
                    // Poni 
                    thetaBatas = 1.30 + ((sudut_dahi - 0.12) / (0.76 - 0.12)) * (1.40 - 1.30);
                } else {
                    // Melengkung turun 
                    const t = (sudut_dahi - 0.76) / (Math.PI / 2 - 0.76);
                    const smooth = t * t * (3 - 2 * t);
                    thetaBatas = 1.40 + smooth * (Math.PI * 0.78 - 1.40);
                }
            }

            const thetaBaru = (theta / maxTheta) * thetaBatas;
            let nx = -Math.cos(phi) * Math.sin(thetaBaru);
            let ny = Math.cos(thetaBaru);
            let nz = Math.sin(phi) * Math.sin(thetaBaru);

            // rambut samping
            const dy = ny - 0.12;
            const lebarY = dy > 0 ? 0.11 : 0.32; // atas melengkung cepat, bawah menyatu halus ke pipi
            const faktorY = Math.exp(-Math.abs(dy) / lebarY);

            const dz = nz - 0.08;
            const faktorZ = Math.exp(-(dz * dz) / (2 * 0.40 * 0.40));
            const faktorSamping = Math.pow(Math.abs(nx), 3);

            const sayap = 0.18 * faktorSamping * faktorY * faktorZ;
            nx += Math.sign(nx) * sayap;
            ny += 0.25 * sayap;

            pos.setXYZ(i, nx, ny, nz);
        }
        geo_rambut.computeVertexNormals();

        const rambut_mesh = new THREE.Mesh(geo_rambut, mat_rambut);
        grup_rambut.add(rambut_mesh);

        return grup_rambut;
    }

    buttercup.add(buatRambut());

    // mata buttercup
    const grup_mata = new THREE.Group();
    grup_mata.scale.set(
        1.2 * 1.15 + 0.015,
        1.2 * 0.95 + 0.015,
        1.2 * 0.96 + 0.015
    );

    // 5 lapisan mata
    const geo_outline = new THREE.SphereGeometry(0.996, 48, 24, 0, Math.PI * 2, 0, 0.395);
    geo_outline.rotateX(Math.PI / 2);

    const geo_putih_luar = new THREE.SphereGeometry(1.000, 48, 24, 0, Math.PI * 2, 0, 0.375);
    geo_putih_luar.rotateX(Math.PI / 2);

    const geo_ijo = new THREE.SphereGeometry(1.005, 48, 24, 0, Math.PI * 2, 0, 0.305);
    geo_ijo.rotateX(Math.PI / 2);

    const geo_item = new THREE.SphereGeometry(1.010, 48, 24, 0, Math.PI * 2, 0, 0.235);
    geo_item.rotateX(Math.PI / 2);

    const geo_putih_dalem = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.085);
    geo_putih_dalem.rotateX(Math.PI / 2);

    const geo_kelopak = new THREE.SphereGeometry(1.020, 48, 24, Math.PI, Math.PI, 0, 0.46);
    geo_kelopak.rotateX(Math.PI / 2);
    geo_kelopak.rotateX(-0.15); 

    const geo_garis_kelopak = new THREE.TorusGeometry(1.021, 0.012, 10, 32, 0.71);
    geo_garis_kelopak.rotateZ(Math.PI / 2 - 0.37);
    geo_garis_kelopak.rotateX(Math.PI / 2);
    geo_garis_kelopak.rotateX(-0.15);

        function buatMata(sisi) {
        const mata = new THREE.Group();
        mata.rotation.set(0.04, sisi * 0.43, 0, 'YXZ');

        const outline = new THREE.Mesh(geo_outline, material_mata_hitam);
        const sklera = new THREE.Mesh(geo_putih_luar, material_mata_putih);

        const iris = new THREE.Mesh(geo_ijo, material_mata_hijau);
        iris.rotation.set(-0.02, -sisi * 0.05, 0);

        const pupil = new THREE.Mesh(geo_item, material_mata_hitam);
        pupil.rotation.set(-0.055, -sisi * 0.07, 0); // agak naik melirik ke atas

        const highlight = new THREE.Mesh(geo_putih_dalem, material_mata_putih);
        highlight.rotation.set(-0.07, -sisi * 0.06, 0);

        // kelopak garis  miring
        const kelopak = new THREE.Mesh(geo_kelopak, material_kulit);
        kelopak.rotation.z = sisi * 0.35;

        const garis_kelopak = new THREE.Mesh(geo_garis_kelopak, material_mata_hitam);
        garis_kelopak.rotation.z = sisi * 0.35;

        mata.add(outline, sklera, iris, pupil, highlight, kelopak, garis_kelopak);
        return mata;
    }

    const mata_kiri = buatMata(-1);
    const mata_kanan = buatMata(1);

    const geo_mulut = new THREE.TorusGeometry(0.095, 0.020, 12, 24, Math.PI);
        const mulut = new THREE.Mesh(geo_mulut, mat_hitam);
        mulut.position.set(0, -0.46, 1.075);
        mulut.rotation.z = Math.PI;
        mulut.rotation.x = 0.38;
        buttercup.add(mulut);

    grup_mata.add(mata_kiri, mata_kanan);
    buttercup.add(grup_mata);

    // baju buttercup
    function baju() {
        const grup_badan = new THREE.Group();

        const gaun_atas = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.26, 32), mat_baju_hijau);
        gaun_atas.position.set(0, -1.18, -0.04);

        const gaun_sabuk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 32), mat_baju_hitam);
        gaun_sabuk.position.set(0, -1.42, -0.04);

        const gaun_bawah = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.41, 0.13, 32), mat_baju_hijau);
        gaun_bawah.position.set(0, -1.595, -0.04);

        grup_badan.add(gaun_atas, gaun_sabuk, gaun_bawah);
        return grup_badan;
    }

    buttercup.add(baju());

    // tangan sidakep buttercup
    function buatTangan(sisi, diDepan = false) {
        const tangan = new THREE.Group();
        // 1. Lengan atas
        const geo_lengan_atas = new THREE.CapsuleGeometry(0.105, 0.16, 12, 20);
        geo_lengan_atas.rotateX(Math.PI / 2);
        const lengan_atas = new THREE.Mesh(geo_lengan_atas, material_kulit);
        lengan_atas.position.set(sisi * 0.24, -1.17, 0.10);
        lengan_atas.rotation.set(0.32, sisi * 0.15, 0);
        tangan.add(lengan_atas);

        // bayangan lengan atas
        const geo_bayangan_atas = new THREE.CapsuleGeometry(0.115, 0.16, 12, 20);
        geo_bayangan_atas.rotateX(Math.PI / 2);
        const bayangan_atas = new THREE.Mesh(geo_bayangan_atas, material_bayangan_kulit);
        bayangan_atas.position.copy(lengan_atas.position);
        bayangan_atas.rotation.copy(lengan_atas.rotation);
        tangan.add(bayangan_atas);

        // 2. Lengan bawah
        const geo_lengan_depan = new THREE.CapsuleGeometry(0.125, 0.18, 16, 24);
        geo_lengan_depan.rotateZ(Math.PI / 2); 
        const lengan_depan = new THREE.Mesh(geo_lengan_depan, material_kulit);
        const zDepan = diDepan ? 0.305 : 0.235; 
        lengan_depan.position.set(sisi * 0.215, -1.21, zDepan);
        lengan_depan.rotation.y = sisi * 0.42;   // melengkung masuk
        lengan_depan.rotation.z = -sisi * 0.15;  // miring 
        tangan.add(lengan_depan);

        // bayangan lengan bawah
        const geo_bayangan_depan = new THREE.CapsuleGeometry(0.137, 0.18, 16, 24);
        geo_bayangan_depan.rotateZ(Math.PI / 2);
        const bayangan_depan = new THREE.Mesh(geo_bayangan_depan, material_bayangan_kulit);
        bayangan_depan.position.copy(lengan_depan.position);
        bayangan_depan.rotation.copy(lengan_depan.rotation);
        tangan.add(bayangan_depan);

        return tangan;
    }
    buttercup.add(buatTangan(-1, true));  // Tangan kiri
    buttercup.add(buatTangan(1, false));  // Tangan kanan

    function buatKaki(sisi) {
        const kaki = new THREE.Group();

        const geo_kaus = new THREE.CylinderGeometry(0.145, 0.135, 0.50, 24);
        const kaus = new THREE.Mesh(geo_kaus, mat_putih);
        kaus.position.set(0, -1.36, 0);
        kaki.add(kaus);

        const geo_sepatu = new THREE.SphereGeometry(0.17, 24, 24);
        const sepatu = new THREE.Mesh(geo_sepatu, mat_hitam);
        sepatu.scale.set(0.95, 0.75, 1.32);
        sepatu.position.set(0, -1.65, 0.05);
        kaki.add(sepatu);

        const geo_detail = new THREE.SphereGeometry(0.09, 16, 16);
        const detail = new THREE.Mesh(geo_detail, mat_putih);
        detail.scale.set(0.95, 0.42, 0.85);
        detail.position.set(0, -1.545, 0.07);
        kaki.add(detail);

        kaki.position.set(sisi * 0.21, -0.35, -0.02);
        return kaki;
    }
    buttercup.add(buatKaki(-1)); // Kaki kiri
    buttercup.add(buatKaki(1));  // Kaki kanan

    return buttercup;
}