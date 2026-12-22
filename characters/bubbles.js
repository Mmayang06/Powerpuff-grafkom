import * as THREE from 'three';

export function createBubbles() {
    // warna
    const mat_kulit = new THREE.MeshLambertMaterial({ color: 0xFFD9C2 });
    const mat_rambut = new THREE.MeshLambertMaterial({ color: 0xFFD83B });
    const mat_ikat = new THREE.MeshLambertMaterial({ color: 0x4C8EDA });
    const mat_baju_biru = new THREE.MeshLambertMaterial({ color: 0x62AEEB });
    const mat_hitam = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
    const mat_putih = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
    const mat_iris = new THREE.MeshLambertMaterial({ color: 0x5BA6E8 });

    const bubbles = new THREE.Group();

    // kepala
    const geo_kepala = new THREE.SphereGeometry(1.15, 32, 32);
    const kepala = new THREE.Mesh(geo_kepala, mat_kulit);
    kepala.scale.set(1.12, 0.96, 0.94);
    kepala.position.set(0, 0.85, 0);
    bubbles.add(kepala);

    // rambut
    const geo_rambut_atas = new THREE.SphereGeometry(1.18, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.40);
    const rambut_atas = new THREE.Mesh(geo_rambut_atas, mat_rambut);
    rambut_atas.scale.set(1.13, 0.97, 0.96);
    rambut_atas.position.set(0, 0.90, -0.06);
    rambut_atas.rotation.x = -0.24;
    bubbles.add(rambut_atas);

    const geo_rambut_belakang = new THREE.SphereGeometry(1.18, 32, 32, Math.PI, Math.PI, 0, Math.PI);
    const rambut_belakang = new THREE.Mesh(geo_rambut_belakang, mat_rambut);
    rambut_belakang.scale.set(1.13, 0.97, 0.96);
    rambut_belakang.position.set(0, 0.86, -0.02);
    bubbles.add(rambut_belakang);

    const geo_poni = new THREE.SphereGeometry(0.58, 32, 24);

    const poni_kiri = new THREE.Mesh(geo_poni, mat_rambut);
    poni_kiri.scale.set(1.12, 0.52, 0.88);
    poni_kiri.position.set(-0.54, 1.44, 0.50);
    poni_kiri.rotation.z = 0.35;
    poni_kiri.rotation.y = -0.20;
    bubbles.add(poni_kiri);

    const poni_kanan = new THREE.Mesh(geo_poni, mat_rambut);
    poni_kanan.scale.set(1.12, 0.52, 0.88);
    poni_kanan.position.set(0.54, 1.44, 0.50);
    poni_kanan.rotation.z = -0.35;
    poni_kanan.rotation.y = 0.20;
    bubbles.add(poni_kanan);

    function buatKuncir(sisi) {
        const kuncir = new THREE.Group();

        const geo_ikat = new THREE.TorusGeometry(0.16, 0.065, 16, 24);
        const ikat = new THREE.Mesh(geo_ikat, mat_ikat);
        ikat.position.set(sisi * 1.15, 1.52, 0.06);
        ikat.rotation.y = Math.PI / 2;
        ikat.rotation.x = sisi * 0.45;
        kuncir.add(ikat);

        const geo_puff = new THREE.SphereGeometry(0.45, 24, 24);
        const puff = new THREE.Mesh(geo_puff, mat_rambut);
        puff.scale.set(1.12, 0.92, 0.88);
        puff.position.set(sisi * 1.62, 1.58, -0.02);
        puff.rotation.z = sisi * 0.15;
        kuncir.add(puff);

        const geo_ujung = new THREE.ConeGeometry(0.28, 0.55, 24);
        const ujung = new THREE.Mesh(geo_ujung, mat_rambut);
        ujung.position.set(sisi * 2.02, 1.72, -0.02);
        ujung.rotation.z = -sisi * 0.85;
        kuncir.add(ujung);

        return kuncir;
    }

    const kuncirKiri = buatKuncir(-1);
    const kuncirKanan = buatKuncir(1);
    bubbles.add(kuncirKiri); // Kuncir kiri
    bubbles.add(kuncirKanan); // Kuncir kanan

    // mata
    const grup_mata = new THREE.Group();
    grup_mata.position.set(0, 0.85, 0);
    grup_mata.scale.set(
        1.15 * 1.12 + 0.012,
        1.15 * 0.96 + 0.012,
        1.15 * 0.94 + 0.012
    );

    const geo_outline = new THREE.SphereGeometry(0.996, 48, 24, 0, Math.PI * 2, 0, 0.395);
    geo_outline.rotateX(Math.PI / 2);

    const geo_sclera = new THREE.SphereGeometry(1.000, 48, 24, 0, Math.PI * 2, 0, 0.375);
    geo_sclera.rotateX(Math.PI / 2);

    const geo_iris = new THREE.SphereGeometry(1.005, 48, 24, 0, Math.PI * 2, 0, 0.305);
    geo_iris.rotateX(Math.PI / 2);

    const geo_pupil = new THREE.SphereGeometry(1.010, 48, 24, 0, Math.PI * 2, 0, 0.235);
    geo_pupil.rotateX(Math.PI / 2);

    const geo_kilau = new THREE.SphereGeometry(1.015, 48, 24, 0, Math.PI * 2, 0, 0.085);
    geo_kilau.rotateX(Math.PI / 2);

    const starrySparkles = [];
    const mat_bintang = new THREE.MeshBasicMaterial({ color: 0xFFE97D });

    function buatMata(sisi) {
        const mata = new THREE.Group();
        mata.rotation.set(0.06, sisi * 0.42, 0, 'YXZ');

        const outline = new THREE.Mesh(geo_outline, mat_hitam);
        const sclera = new THREE.Mesh(geo_sclera, mat_putih);

        const iris = new THREE.Mesh(geo_iris, mat_iris);
        iris.rotation.set(0, -sisi * 0.04, 0);

        const pupil = new THREE.Mesh(geo_pupil, mat_hitam);
        pupil.rotation.set(-0.015, -sisi * 0.06, 0);

        const kilau = new THREE.Mesh(geo_kilau, mat_putih);
        kilau.rotation.set(-0.04, -sisi * 0.06, 0);

        // Bintang kilau di dalam mata saat ekspresi ceria
        const starShape = new THREE.Shape();
        for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 0.095 : 0.036;
            const a = (i * Math.PI) / 4;
            if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        starShape.closePath();
        const star = new THREE.Mesh(new THREE.ShapeGeometry(starShape), mat_bintang);
        star.position.set(-sisi * 0.04, 0.06, 1.022);
        star.visible = false;
        starrySparkles.push(star);

        const kilau2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), mat_putih);
        kilau2.scale.set(1, 1, 0.25);
        kilau2.position.set(sisi * 0.08, -0.07, 1.02);
        kilau2.visible = false;
        starrySparkles.push(kilau2);

        mata.add(outline, sclera, iris, pupil, kilau, star, kilau2);
        return mata;
    }

    grup_mata.add(buatMata(-1)); // Mata kiri
    grup_mata.add(buatMata(1));  // Mata kanan
    bubbles.add(grup_mata);

    const geo_mulut = new THREE.TorusGeometry(0.11, 0.022, 12, 24, Math.PI);
    const mulut = new THREE.Mesh(geo_mulut, mat_hitam);
    mulut.position.set(0, 0.42, 1.04);
    mulut.rotation.z = Math.PI;
    mulut.rotation.x = 0.22;
    bubbles.add(mulut);

    // badan
    const geo_baju_atas = new THREE.CylinderGeometry(0.28, 0.37, 0.32, 32);
    const baju_atas = new THREE.Mesh(geo_baju_atas, mat_baju_biru);
    baju_atas.position.set(0, -0.36, 0);
    bubbles.add(baju_atas);

    const geo_baju_tengah = new THREE.CylinderGeometry(0.37, 0.46, 0.32, 32);
    const baju_tengah = new THREE.Mesh(geo_baju_tengah, mat_hitam);
    baju_tengah.position.set(0, -0.68, 0);
    bubbles.add(baju_tengah);

    const geo_baju_bawah = new THREE.CylinderGeometry(0.46, 0.55, 0.30, 32);
    const baju_bawah = new THREE.Mesh(geo_baju_bawah, mat_baju_biru);
    baju_bawah.position.set(0, -0.99, 0);
    bubbles.add(baju_bawah);

    // tangan
    function buatTangan(sisi) {
        const tangan = new THREE.Group();

        const geo_lengan = new THREE.CapsuleGeometry(0.11, 0.34, 12, 24);
        const lengan = new THREE.Mesh(geo_lengan, mat_kulit);
        tangan.add(lengan);

        tangan.position.set(sisi * 0.46, -0.58, 0.02);
        tangan.rotation.z = sisi * 0.42;
        return tangan;
    }

    const tanganKiri = buatTangan(-1);
    const tanganKanan = buatTangan(1);
    bubbles.add(tanganKiri); // Tangan kiri
    bubbles.add(tanganKanan); // Tangan kanan

    // kaki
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

        kaki.position.set(sisi * 0.21, 0, 0);
        return kaki;
    }

    const kakiKiri = buatKaki(-1);
    const kakiKanan = buatKaki(1);
    bubbles.add(kakiKiri); // Kaki kiri (index 14)
    bubbles.add(kakiKanan); // Kaki kanan (index 15)

    // Elemen ekspresi ceria ditambahkan setelah index 0..15 agar urutan children tetap kompatibel
    const mat_pipi = new THREE.MeshBasicMaterial({ color: 0xFF9EB5, transparent: true, opacity: 0.58 });
    const geo_pipi = new THREE.SphereGeometry(0.16, 20, 16);
    const pipiKiri = new THREE.Mesh(geo_pipi, mat_pipi);
    pipiKiri.scale.set(1.25, 0.68, 0.22);
    pipiKiri.position.set(-0.62, 0.48, 0.90);
    pipiKiri.rotation.y = -0.52;
    pipiKiri.visible = false;

    const pipiKanan = new THREE.Mesh(geo_pipi, mat_pipi);
    pipiKanan.scale.set(1.25, 0.68, 0.22);
    pipiKanan.position.set(0.62, 0.48, 0.90);
    pipiKanan.rotation.y = 0.52;
    pipiKanan.visible = false;
    bubbles.add(pipiKiri, pipiKanan);

    const mulutSenangGroup = new THREE.Group();
    mulutSenangGroup.position.set(0, 0.41, 1.04);
    mulutSenangGroup.rotation.x = 0.22;

    const smileShape = new THREE.Shape();
    smileShape.moveTo(-0.15, 0.03);
    smileShape.lineTo(0.15, 0.03);
    smileShape.absarc(0, 0.03, 0.15, 0, Math.PI, true);
    const smileOuter = new THREE.Mesh(
        new THREE.ShapeGeometry(smileShape),
        new THREE.MeshBasicMaterial({ color: 0x3B1A22, side: THREE.DoubleSide })
    );
    const tongueShape = new THREE.Shape();
    tongueShape.absarc(0, -0.05, 0.085, 0, Math.PI, false);
    tongueShape.closePath();
    const tongue = new THREE.Mesh(
        new THREE.ShapeGeometry(tongueShape),
        new THREE.MeshBasicMaterial({ color: 0xFF7B9C, side: THREE.DoubleSide })
    );
    tongue.position.z = 0.005;
    mulutSenangGroup.add(smileOuter, tongue);
    mulutSenangGroup.visible = false;
    bubbles.add(mulutSenangGroup);

    bubbles.userData.setHappy = (aktif = true) => {
        mulut.visible = !aktif;
        mulutSenangGroup.visible = aktif;
        pipiKiri.visible = aktif;
        pipiKanan.visible = aktif;
        starrySparkles.forEach((s) => {
            s.visible = aktif;
        });
    };

    bubbles.userData.updateHappy = (elapsed, active = true) => {
        starrySparkles.forEach((star, idx) => {
            const s = 1 + Math.sin(elapsed * 6.0 + idx * 1.4) * 0.18;
            star.scale.setScalar(s);
        });
        if (!active) {
            tanganKiri.position.set(-0.46, -0.58, 0.02);
            tanganKanan.position.set(0.46, -0.58, 0.02);
            tanganKiri.rotation.set(0, 0, -0.42);
            tanganKanan.rotation.set(0, 0, 0.42);
            kakiKiri.position.y = 0;
            kakiKanan.position.y = 0;
            kakiKiri.rotation.x = 0;
            kakiKanan.rotation.x = 0;
            kuncirKiri.position.y = 0;
            kuncirKanan.position.y = 0;
            return;
        }
        // Tangan terangkat ke atas sambil melambai ceria
        const wave = Math.sin(elapsed * 9.5);
        tanganKiri.position.set(-0.56, -0.26, 0.08);
        tanganKanan.position.set(0.56, -0.26, 0.08);
        tanganKiri.rotation.set(-0.35, 0, -2.35 + wave * 0.34);
        tanganKanan.rotation.set(-0.35, 0, 2.35 + wave * 0.34);

        // Kaki menendang / melompat bergantian dengan semangat
        const kickL = Math.max(0, Math.sin(elapsed * 16));
        const kickR = Math.max(0, -Math.sin(elapsed * 16));
        kakiKiri.position.y = kickL * 0.14;
        kakiKanan.position.y = kickR * 0.14;
        kakiKiri.rotation.x = -kickL * 0.35;
        kakiKanan.rotation.x = -kickR * 0.35;

        // Kuncir rambut ikut memantul ceria
        const bounce = Math.abs(Math.sin(elapsed * 16));
        kuncirKiri.position.y = bounce * 0.09;
        kuncirKanan.position.y = bounce * 0.09;
    };

    return bubbles;
}