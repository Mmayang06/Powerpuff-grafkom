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
    const kepalaGroup = new THREE.Group();
    buttercup.add(kepalaGroup);

    // kepala buttercup
    function buatKepala() {
        const kepala_buttercup = new THREE.SphereGeometry(1.2, 48, 48);
        const kepala_mesh = new THREE.Mesh(kepala_buttercup, material_kulit);
        kepala_mesh.scale.set(1.15, 0.95, 0.96);
        return kepala_mesh;
    }
    kepalaGroup.add(buatKepala());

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

    kepalaGroup.add(buatRambut());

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

    const geo_kedip_tutup = new THREE.SphereGeometry(1.022, 36, 20, 0, Math.PI * 2, 0, 0.415);
    geo_kedip_tutup.rotateX(Math.PI / 2);
    const geo_kedip_garis = new THREE.TorusGeometry(1.024, 0.012, 10, 32, 0.72);
    geo_kedip_garis.rotateZ(Math.PI / 2 - 0.36);
    geo_kedip_garis.rotateX(Math.PI / 2);

    const lidList = [];
    const kedipList = [];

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

        // kelopak garis miring
        const lidGroup = new THREE.Group();
        const kelopak = new THREE.Mesh(geo_kelopak, material_kulit);
        kelopak.rotation.z = sisi * 0.35;

        const garis_kelopak = new THREE.Mesh(geo_garis_kelopak, material_mata_hitam);
        garis_kelopak.rotation.z = sisi * 0.35;
        lidGroup.add(kelopak, garis_kelopak);
        lidList.push({ lidGroup, kelopak, garis_kelopak, sisi });

        const kedipGroup = new THREE.Group();
        kedipGroup.add(
            new THREE.Mesh(geo_kedip_tutup, material_kulit),
            new THREE.Mesh(geo_kedip_garis, material_mata_hitam)
        );
        kedipGroup.visible = false;
        kedipList.push(kedipGroup);

        mata.add(outline, sklera, iris, pupil, highlight, lidGroup, kedipGroup);
        return mata;
    }

    const mata_kiri = buatMata(-1);
    const mata_kanan = buatMata(1);

    const geo_mulut = new THREE.TorusGeometry(0.095, 0.020, 12, 24, Math.PI);
        const mulut = new THREE.Mesh(geo_mulut, mat_hitam);
        mulut.position.set(0, -0.46, 1.075);
        mulut.rotation.z = Math.PI;
        mulut.rotation.x = 0.38;
        kepalaGroup.add(mulut);

    grup_mata.add(mata_kiri, mata_kanan);
    kepalaGroup.add(grup_mata);

    buttercup.userData.head = kepalaGroup;
    buttercup.userData.setBlink = (closed) => {
        kedipList.forEach((k) => { k.visible = closed; });
    };

    // baju buttercup
    function baju() {
        const grup_badan = new THREE.Group();

        const gaun_atas = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.37, 0.32, 32), mat_baju_hijau);
        gaun_atas.position.set(0, -1.21, -0.04);

        const gaun_sabuk = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.46, 0.32, 32), mat_baju_hitam);
        gaun_sabuk.position.set(0, -1.53, -0.04);

        const gaun_bawah = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.55, 0.30, 32), mat_baju_hijau);
        gaun_bawah.position.set(0, -1.84, -0.04);

        grup_badan.add(gaun_atas, gaun_sabuk, gaun_bawah);
        return grup_badan;
    }

    buttercup.add(baju());

    // tangan buttercup
    const armPoses = [];

    function buatTangan(sisi, diDepan = false) {
        const bahu = new THREE.Group();
        bahu.position.set(sisi * 0.32, -1.18, 0.04);

        const geo_lengan_atas = new THREE.CapsuleGeometry(0.105, 0.14, 12, 20);
        const lengan_atas = new THREE.Mesh(geo_lengan_atas, material_kulit);
        lengan_atas.position.set(0, -0.09, 0);
        bahu.add(lengan_atas);

        const geo_bayangan_atas = new THREE.CapsuleGeometry(0.115, 0.14, 12, 20);
        const bayangan_atas = new THREE.Mesh(geo_bayangan_atas, material_bayangan_kulit);
        bayangan_atas.position.copy(lengan_atas.position);
        bahu.add(bayangan_atas);

        const elbow = new THREE.Group();
        elbow.position.set(0, -0.18, 0);
        bahu.add(elbow);

        const geo_lengan_depan = new THREE.CapsuleGeometry(0.118, 0.16, 16, 24);
        const lengan_depan = new THREE.Mesh(geo_lengan_depan, material_kulit);
        lengan_depan.position.set(0, -0.12, 0);
        elbow.add(lengan_depan);

        const geo_bayangan_depan = new THREE.CapsuleGeometry(0.130, 0.16, 16, 24);
        const bayangan_depan = new THREE.Mesh(geo_bayangan_depan, material_bayangan_kulit);
        bayangan_depan.position.copy(lengan_depan.position);
        elbow.add(bayangan_depan);

        const qBahuIdle = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, sisi * 0.42));
        const qElbowIdle = new THREE.Quaternion();

        const qBahuSidakep = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.30, -sisi * 0.18, -sisi * 0.12));
        bahu.quaternion.copy(qBahuSidakep);
        bahu.updateMatrixWorld(true);
        const elbowWorld = new THREE.Vector3(0, -0.18, 0).applyMatrix4(bahu.matrixWorld);
        const targetWrist = new THREE.Vector3(-sisi * 0.06, -1.29, diDepan ? 0.38 : 0.29);
        const dirLocal = targetWrist.sub(elbowWorld).normalize().applyQuaternion(qBahuSidakep.clone().invert());
        const qElbowSidakep = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirLocal);

        armPoses.push({ bahu, elbow, qBahuIdle, qElbowIdle, qBahuSidakep, qElbowSidakep });
        return bahu;
    }
    const armL = buatTangan(-1, true);
    const armR = buatTangan(1, false);
    buttercup.add(armL, armR);

    function buatKaki(sisi) {
        const kaki = new THREE.Group();

        const geo_kaus = new THREE.CylinderGeometry(0.145, 0.135, 0.50, 24);
        const kaus = new THREE.Mesh(geo_kaus, mat_putih);
        kaus.position.set(0, -0.25, 0);
        kaki.add(kaus);

        const geo_sepatu = new THREE.SphereGeometry(0.17, 24, 24);
        const sepatu = new THREE.Mesh(geo_sepatu, mat_hitam);
        sepatu.scale.set(0.95, 0.75, 1.32);
        sepatu.position.set(0, -0.54, 0.05);
        kaki.add(sepatu);

        const geo_detail = new THREE.SphereGeometry(0.09, 16, 16);
        const detail = new THREE.Mesh(geo_detail, mat_putih);
        detail.scale.set(0.95, 0.42, 0.85);
        detail.position.set(0, -0.435, 0.07);
        kaki.add(detail);

        kaki.position.set(sisi * 0.21, -1.96, -0.02);
        return kaki;
    }
    const legL = buatKaki(-1);
    const legR = buatKaki(1);
    buttercup.add(legL, legR);

    buttercup.userData.arms = [armL, armR];
    buttercup.userData.legs = [legL, legR];
    buttercup.userData.setPose = (t = 1) => {
        const p = THREE.MathUtils.clamp(t, 0, 1);
        armPoses.forEach(({ bahu, elbow, qBahuIdle, qElbowIdle, qBahuSidakep, qElbowSidakep }) => {
            bahu.quaternion.slerpQuaternions(qBahuIdle, qBahuSidakep, p);
            elbow.quaternion.slerpQuaternions(qElbowIdle, qElbowSidakep, p);
        });
        lidList.forEach(({ lidGroup, kelopak, garis_kelopak, sisi }) => {
            lidGroup.rotation.x = THREE.MathUtils.lerp(-0.27, 0, p);
            const zAng = THREE.MathUtils.lerp(0, sisi * 0.35, p);
            kelopak.rotation.z = zAng;
            garis_kelopak.rotation.z = zAng;
        });
        mulut.scale.set(
            THREE.MathUtils.lerp(1.12, 0.94, p),
            THREE.MathUtils.lerp(1.22, 0.80, p),
            1
        );
        mulut.rotation.z = Math.PI - THREE.MathUtils.lerp(0, 0.10, p);
    };
    buttercup.userData.setPose(1);

    return buttercup;
}