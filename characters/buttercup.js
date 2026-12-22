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

    const geo_item_starry = new THREE.SphereGeometry(1.012, 48, 24, 0, Math.PI * 2, 0, 0.285);
    geo_item_starry.rotateX(Math.PI / 2);

    const geo_putih_dalem = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.085);
    geo_putih_dalem.rotateX(Math.PI / 2);

    // bentuk bintang 4 ujung buat ekspresi mata berbinar
    function buatGeoBintangKilau(rLuar, rDalam) {
        const s = new THREE.Shape();
        for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? rLuar : rDalam;
            const a = (i * Math.PI) / 4;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
        }
        s.closePath();
        return new THREE.ShapeGeometry(s);
    }

    const mat_bintang_kuning = new THREE.MeshBasicMaterial({ color: 0xffe44d, side: THREE.DoubleSide });
    const mat_bintang_putih = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const geo_bintang_besar = buatGeoBintangKilau(0.115, 0.046);
    const geo_bintang_sedang = buatGeoBintangKilau(0.085, 0.035);
    const geo_bintang_kecil = buatGeoBintangKilau(0.042, 0.016);
    const geo_kilau_bulat_besar = new THREE.CircleGeometry(0.068, 24);
    const geo_kilau_bulat_kecil = new THREE.CircleGeometry(0.036, 20);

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
    const starryList = [];
    const starrySparkles = [];

        function buatMata(sisi) {
        const mata = new THREE.Group();
        mata.rotation.set(0.04, sisi * 0.43, 0, 'YXZ');

        const outline = new THREE.Mesh(geo_outline, material_mata_hitam);
        const sklera = new THREE.Mesh(geo_putih_luar, material_mata_putih);

        const iris = new THREE.Mesh(geo_ijo, material_mata_hijau);
        iris.rotation.set(-0.02, -sisi * 0.05, 0);

        const pupil = new THREE.Mesh(geo_item, material_mata_hitam);
        pupil.rotation.set(-0.055, -sisi * 0.07, 0); 

        const highlight = new THREE.Mesh(geo_putih_dalem, material_mata_putih);
        highlight.rotation.set(-0.07, -sisi * 0.06, 0);

        // mata bintang stary
        const starryGroup = new THREE.Group();
        const pupilBesar = new THREE.Mesh(geo_item_starry, material_mata_hitam);
        pupilBesar.rotation.set(-0.045, -sisi * 0.05, 0);
        starryGroup.add(pupilBesar);

        const daftarKilau = [
            { geo: geo_bintang_besar, mat: mat_bintang_kuning, rx: -0.05, ry: -sisi * 0.08, rotZ: 0.14, twinkle: true },
            { geo: geo_bintang_sedang, mat: mat_bintang_kuning, rx: 0.08, ry: -sisi * 0.01, rotZ: -0.12, twinkle: true },
            { geo: geo_kilau_bulat_besar, mat: mat_bintang_putih, rx: -0.15, ry: sisi * 0.05, rotZ: 0, twinkle: false },
            { geo: geo_kilau_bulat_kecil, mat: mat_bintang_putih, rx: -0.05, ry: sisi * 0.12, rotZ: 0, twinkle: false },
            { geo: geo_bintang_kecil, mat: mat_bintang_putih, rx: 0.05, ry: sisi * 0.11, rotZ: 0, twinkle: true },
            { geo: geo_bintang_kecil, mat: mat_bintang_putih, rx: 0.07, ry: -sisi * 0.14, rotZ: 0, twinkle: true },
        ];
        daftarKilau.forEach((k) => {
            const holder = new THREE.Group();
            holder.rotation.set(k.rx, k.ry, 0);
            const star = new THREE.Mesh(k.geo, k.mat);
            star.position.z = 1.022;
            star.rotation.z = k.rotZ;
            holder.add(star);
            starryGroup.add(holder);
            if (k.twinkle) starrySparkles.push(star);
        });
        starryGroup.visible = false;
        starryList.push({ starryGroup, highlight, pupil });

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

        mata.add(outline, sklera, iris, pupil, highlight, starryGroup, lidGroup, kedipGroup);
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

    // mulut terbuka ceria + tangan bulat ber-outline di depan pipi buat mode kagum
    const mulutSenangGroup = new THREE.Group();
    const mulutShape = new THREE.Shape();
    mulutShape.moveTo(-0.18, 0.05);
    mulutShape.quadraticCurveTo(0, 0.09, 0.18, 0.05);
    mulutShape.quadraticCurveTo(0.19, -0.22, 0, -0.24);
    mulutShape.quadraticCurveTo(-0.19, -0.22, -0.18, 0.05);

    const mulutOutline = new THREE.Mesh(
        new THREE.ShapeGeometry(mulutShape),
        new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
    );
    mulutOutline.scale.setScalar(1.16);
    mulutOutline.position.z = -0.004;

    const mulutDalam = new THREE.Mesh(
        new THREE.ShapeGeometry(mulutShape),
        new THREE.MeshBasicMaterial({ color: 0x8b2c3b, side: THREE.DoubleSide })
    );

    const lidahShape = new THREE.Shape();
    lidahShape.absellipse(0, -0.13, 0.12, 0.085, 0, Math.PI * 2, false, 0);
    const lidah = new THREE.Mesh(
        new THREE.ShapeGeometry(lidahShape),
        new THREE.MeshBasicMaterial({ color: 0xf48da0, side: THREE.DoubleSide })
    );
    lidah.position.z = 0.005;

    mulutSenangGroup.add(mulutOutline, mulutDalam, lidah);
    mulutSenangGroup.position.set(0, -0.44, 1.095);
    mulutSenangGroup.rotation.x = 0.34;
    mulutSenangGroup.visible = false;
    kepalaGroup.add(mulutSenangGroup);

    const cheekHandsGroup = new THREE.Group();
    const cheekHands = [];
    [-1, 1].forEach((sisi) => {
        const handPivot = new THREE.Group();
        handPivot.position.set(sisi * 0.22, -0.94, 0.94);
        handPivot.rotation.set(0.32, -sisi * 0.18, -sisi * 0.28);

        const handMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.14, 16, 24), material_kulit);
        handMesh.scale.set(0.95, 1.12, 0.72);
        const handOutline = new THREE.Mesh(new THREE.CapsuleGeometry(0.176, 0.145, 16, 24), material_bayangan_kulit);
        handOutline.scale.set(0.96, 1.13, 0.74);

        handPivot.add(handMesh, handOutline);
        cheekHandsGroup.add(handPivot);
        cheekHands.push({ handPivot, sisi, baseY: -0.94, baseRotZ: -sisi * 0.28 });
    });
    cheekHandsGroup.visible = false;
    kepalaGroup.add(cheekHandsGroup);

    grup_mata.add(mata_kiri, mata_kanan);
    kepalaGroup.add(grup_mata);

    buttercup.userData.head = kepalaGroup;
    buttercup.userData.eyes = grup_mata;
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

        // pose tangan nangkup pipi dari samping biar jelas kepisah dari dagu
        const bahuIdlePos = bahu.position.clone();
        const bahuPipiPos = new THREE.Vector3(sisi * 0.34, -1.14, 0.14);
        const dirUpperPipi = new THREE.Vector3(sisi * 0.68, 0.34, 0.64).normalize();
        const qBahuPipi = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirUpperPipi);
        const elbowPipiWorld = bahuPipiPos.clone().addScaledVector(dirUpperPipi, 0.18);
        const dirForePipi = new THREE.Vector3(sisi * 0.66, -0.68, 0.62)
            .sub(elbowPipiWorld)
            .normalize()
            .applyQuaternion(qBahuPipi.clone().invert());
        const qElbowPipi = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirForePipi);

        const qBahuSidakep = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.30, -sisi * 0.18, -sisi * 0.12));
        bahu.quaternion.copy(qBahuSidakep);
        bahu.updateMatrixWorld(true);
        const elbowWorld = new THREE.Vector3(0, -0.18, 0).applyMatrix4(bahu.matrixWorld);
        const targetWrist = new THREE.Vector3(-sisi * 0.06, -1.29, diDepan ? 0.38 : 0.29);
        const dirLocal = targetWrist.sub(elbowWorld).normalize().applyQuaternion(qBahuSidakep.clone().invert());
        const qElbowSidakep = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirLocal);

        armPoses.push({
            bahu,
            elbow,
            bahuIdlePos,
            bahuPipiPos,
            qBahuIdle,
            qElbowIdle,
            qBahuPipi,
            qElbowPipi,
            qBahuSidakep,
            qElbowSidakep,
        });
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

    // nyalain/matiin ekspresi mata berbinar + tangan di pipi + mulut senang
    buttercup.userData.setStarry = (aktif = true) => {
        if (aktif) buttercup.userData.setPose(0);
        armPoses.forEach(({ bahu, bahuIdlePos }) => {
            bahu.position.copy(bahuIdlePos);
            bahu.visible = !aktif;
        });
        cheekHandsGroup.visible = aktif;
        mulut.visible = !aktif;
        mulutSenangGroup.visible = aktif;
        lidList.forEach(({ lidGroup }) => { lidGroup.visible = !aktif; });
        starryList.forEach(({ starryGroup, highlight, pupil }) => {
            starryGroup.visible = aktif;
            highlight.visible = !aktif;
            pupil.visible = !aktif;
        });
        kepalaGroup.rotation.x = aktif ? -0.26 : 0;
        if (!aktif) {
            legL.rotation.x = 0;
            legR.rotation.x = 0;
            legL.position.y = -1.96;
            legR.position.y = -1.96;
        }
    };

    // animasi kedip bintang di mata + tangan rapet di dagu + hentak kaki cepat bergantian
    buttercup.userData.updateStarry = (elapsed, active = true) => {
        starrySparkles.forEach((star, idx) => {
            const s = 1 + Math.sin(elapsed * 5.2 + idx * 1.4) * 0.14;
            star.scale.setScalar(s);
        });
        if (!active) {
            legL.rotation.x = 0;
            legR.rotation.x = 0;
            legL.position.y = -1.96;
            legR.position.y = -1.96;
            return;
        }
        const stomp = elapsed * 18;
        const liftL = Math.max(0, Math.sin(stomp));
        const liftR = Math.max(0, -Math.sin(stomp));

        legL.rotation.x = -liftL * 0.95;
        legR.rotation.x = -liftR * 0.95;
        legL.position.y = -1.96 + liftL * 0.22;
        legR.position.y = -1.96 + liftR * 0.22;

        const wiggle = Math.sin(stomp);
        cheekHands.forEach(({ handPivot, sisi, baseY, baseRotZ }) => {
            handPivot.position.y = baseY + Math.abs(wiggle) * 0.04;
            handPivot.rotation.z = baseRotZ + sisi * wiggle * 0.08;
        });
    };

    return buttercup;
}